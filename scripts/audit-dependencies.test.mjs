import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  validateAuditReport,
  readNpmBundle,
  validateNpmBundle,
  validateNpmBundleAuditReport,
  validateNpmReleaseBoundary,
  validateDependencyBoundary,
  validateGlobAbortHandling,
  validateGlobIgnoreBraceLimit,
  validateMinimatchPatternLimit,
  validatePlistWithoutBinaryParser,
} from "./audit-dependencies.mjs";

const advisory = (id) => ({ url: `https://github.com/advisories/${id}` });
const tarAdvisories = [
  "GHSA-25mm-r35j-6hgm",
  "GHSA-wpwg-r92p-fjjh",
  "GHSA-rgjp-p5j7-w36x",
  "GHSA-qv2w-fc3h-pm27",
  "GHSA-p96f-8xj2-g85p",
  "GHSA-mpg7-vg3p-wc3m",
  "GHSA-mhqm-9wj8-w7r4",
  "GHSA-jmj2-9c5q-vw73",
  "GHSA-hqgx-p3r3-2cfg",
  "GHSA-gvrf-jx37-rjv5",
  "GHSA-6wwr-g865-f46r",
  "GHSA-4pf9-5fpx-xmr6",
  "GHSA-3wwj-8j6r-q339",
  "GHSA-98v3-7xjr-fg83",
  "GHSA-ffhw-4r4q-5cwv",
  "GHSA-7c32-79xj-j3jp",
  "GHSA-72fp-85cc-g945",
  "GHSA-xm6h-2993-3ch9",
  "GHSA-9hmx-4f52-v64x",
  "GHSA-343g-5v7x-x325",
  "GHSA-5qxq-cgm8-6j7r",
  "GHSA-9239-v992-p74f",
].map(advisory);
const plistAdvisory = advisory("GHSA-rwwr-mcmf-whxp");
const promzardAdvisory = advisory("GHSA-fc4x-77cm-c82f");
const approvedReport = { plist: [plistAdvisory], promzard: [promzardAdvisory] };
const approvedBundleReport = {
  promzard: [promzardAdvisory],
  "postcss-selector-parser": [advisory("GHSA-67xj-gfww-g738")],
  glob: [advisory("GHSA-3g3m-2fjr-6pw4"), advisory("GHSA-qxr8-q827-836c")],
  minimatch: [advisory("GHSA-g3hv-75wg-m249"), advisory("GHSA-c859-jr93-m5j4")],
  tar: [...tarAdvisories, advisory("GHSA-ph3c-p786-j4rp")],
};
const packageJson = {
  devDependencies: { "@electron-forge/cli": "8.0.1" },
  dependencies: {},
};
// Exercise the reviewed boundary against the real graph instead of duplicating
// every pinned tooling version in a synthetic lockfile.
const lockfile = readFileSync(new URL("../bun.lock", import.meta.url), "utf8");

test("accepts the reviewed plist and promzard findings and the reviewed dependency boundary", () => {
  assert.doesNotThrow(() => validateAuditReport(approvedReport, new Date("2026-12-29T23:59:59Z")));
  assert.doesNotThrow(() => validateDependencyBoundary(packageJson, lockfile));
});

test("rejects the obsolete minimatch exception, new findings, and an expired review", () => {
  const now = new Date("2026-11-07T00:00:00Z");
  assert.throws(
    () => validateAuditReport({ ...approvedReport, minimatch: approvedBundleReport.minimatch }, now),
    /finding set changed \(expected: plist, promzard; got: plist, promzard, minimatch\)/,
  );
  assert.throws(() => validateAuditReport({}, now), /finding set changed \(expected: plist, promzard; got: none\)/);
  assert.throws(() => validateAuditReport({ ...approvedReport, tar: tarAdvisories }, now), /finding set changed/);
  const unknown = advisory("GHSA-aaaa-bbbb-cccc");
  for (const tar of [tarAdvisories, [...tarAdvisories, unknown], [...approvedBundleReport.tar, unknown]]) {
    assert.throws(() => validateNpmBundleAuditReport({ ...approvedBundleReport, tar }, now), /Unexpected tar|Unapproved tar/);
  }
  assert.throws(
    () =>
      validateAuditReport(
        { ...approvedReport, minimatch: [{ url: "https://github.com/advisories/GHSA-aaaa-bbbb-cccc" }] },
        now,
      ),
    /finding set changed/,
  );
  for (const report of [null, [], undefined, "invalid"]) {
    assert.throws(() => validateAuditReport(report, now), /Audit output must be an object/);
  }
  assert.throws(
    () => validateAuditReport(approvedReport, new Date("2026-12-30T00:00:00Z")),
    /exception expired/,
  );
});

test("checks the actual npm bundle and rejects changed inventories before registry submission", async (t) => {
  const bundle = await readNpmBundle(fileURLToPath(new URL("..", import.meta.url)));
  assert.doesNotThrow(() => validateNpmBundle(bundle));
  for (const changed of [null, [], {}, { ...bundle, undici: ["0.0.0"] },
    { ...bundle, "private-package": ["1.0.0"] }]) {
    assert.throws(() => validateNpmBundle(changed), /bundle/);
  }
  const root = mkdtempSync(join(tmpdir(), "npm-bundle-boundary-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const directory = join(root, "node_modules/npm/node_modules/package");
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, "package.json"), JSON.stringify({ name: "__proto__", version: "1.0.0" }));
  await assert.rejects(() => readNpmBundle(root), /bundle changed/);
});

test("accepts only the reviewed plist and promzard advisories for regular dependencies", () => {
  const now = new Date("2026-12-29T23:59:59Z");
  assert.throws(() => validateAuditReport({}, now), /finding set changed/);
  for (const plist of [[], [plistAdvisory, plistAdvisory], [advisory("GHSA-qxr8-q827-836c")],
    [plistAdvisory, advisory("GHSA-new")]]) {
    assert.throws(() => validateAuditReport({ ...approvedReport, plist }, now), /Unexpected plist|Unapproved plist/);
  }
  for (const promzard of [[], [promzardAdvisory, advisory("GHSA-new")], [advisory("GHSA-new")]]) {
    assert.throws(() => validateAuditReport({ ...approvedReport, promzard }, now), /Unexpected promzard|Unapproved promzard/);
  }
});

test("accepts the plist exception only while the installed copy has no binary parser", async () => {
  const { default: installed } = await import(new URL("../node_modules/plist/index.js", import.meta.url));
  assert.doesNotThrow(() => validatePlistWithoutBinaryParser(installed));
  const parse = () => ({});
  assert.throws(() => validatePlistWithoutBinaryParser({ parse, parseBinary: parse }), /binary parser/);
  for (const plist of [undefined, {}, { parseBinary: parse }]) {
    assert.throws(() => validatePlistWithoutBinaryParser(plist), /no longer parses/);
  }
});

test("npm-only advisories cannot become regular dependency exceptions", () => {
  const now = new Date("2026-12-29T23:59:59Z");
  assert.doesNotThrow(() => validateNpmBundleAuditReport(approvedBundleReport, now));
  assert.throws(() => validateAuditReport(approvedBundleReport, now), /finding set changed/);
  assert.throws(() => validateNpmBundleAuditReport(approvedReport, now), /finding set changed/);
  for (const advisories of [[], [...approvedBundleReport.glob, { url: "https://github.com/advisories/GHSA-new" }],
    [{ url: "https://github.com/advisories/GHSA-new" }]]) {
    assert.throws(() => validateNpmBundleAuditReport({ ...approvedBundleReport, glob: advisories }, now), /Unexpected|Unapproved/);
  }
  assert.throws(() => validateNpmBundleAuditReport(approvedBundleReport, new Date("2026-12-30T00:00:00Z")), /expired/);
});

test("rejects release changes that invalidate the npm exception", () => {
  const manifest = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  const config = JSON.parse(readFileSync(new URL("../.releaserc.json", import.meta.url), "utf8"));
  assert.doesNotThrow(() => validateNpmReleaseBoundary(manifest, config));
  for (const changed of [{ ...manifest, private: false }, { ...manifest, workspaces: ["packages/*"] },
    ...["preversion", "version", "postversion"].map((name) => ({ ...manifest, scripts: { [name]: "unexpected" } }))]) {
    assert.throws(() => validateNpmReleaseBoundary(changed, config), /npm/);
  }
  for (const plugin of ["@semantic-release/npm", ["@semantic-release/npm", { npmPublish: true }],
    ["@semantic-release/npm", { npmPublish: false, tarballDir: "dist" }],
    ["@semantic-release/npm", { npmPublish: false, pkgRoot: "other" }]]) {
    assert.throws(() => validateNpmReleaseBoundary(manifest, { plugins: [plugin] }), /npm/);
  }
});

test("rejects additional bundle packages, missing findings, and duplicate advisories", () => {
  const now = new Date("2026-11-07T00:00:00Z");
  assert.throws(() => validateNpmBundleAuditReport({ ...approvedBundleReport, "js-yaml": [] }, now), /finding set changed/);
  for (const [name, url] of [
    ["ip-address", "https://github.com/advisories/GHSA-rxp7-6hxx-x8q5"],
    ["undici", "https://github.com/advisories/GHSA-xjj6-f33q-929c"],
  ]) {
    assert.throws(() => validateNpmBundleAuditReport({ ...approvedBundleReport, [name]: [{ url }] }, now), /finding set changed/);
  }
  assert.throws(() => validateNpmBundleAuditReport({ ...approvedBundleReport, minimatch: [] }, now), /Unexpected/);
  assert.throws(
    () => validateNpmBundleAuditReport({ ...approvedBundleReport, minimatch: Array(2).fill(approvedBundleReport.minimatch[0]) }, now),
    /Unapproved/,
  );
});

test("rejects changes to reviewed tooling versions, copies, and incoming edges", () => {
  for (const changed of [
    lockfile.replace('"picomatch": ["picomatch@2.3.2"', '"picomatch": ["picomatch@2.3.3"'),
    lockfile.replace('"picomatch": "^3 || ^4"', '"picomatch": "*"'),
    lockfile.replace("braces@3.0.3", "braces@3.0.4"),
    lockfile.replace("glob@14.0.7", "glob@14.0.8"),
    lockfile.replace('"minimatch": ["minimatch@11.0.10"', '"minimatch": ["minimatch@11.0.11"'),
    lockfile.replace('"glob": "^13.0.0"', '"glob": "*"'),
    lockfile.replace("http-cache-semantics@4.3.0", "http-cache-semantics@4.3.1"),
    lockfile.replace("micromatch@4.0.8", "micromatch@4.0.9"),
    lockfile.replace('"npm": ["npm@11.21.2"', '"npm": ["npm@11.21.3"'),
    lockfile.replace("@semantic-release/npm@13.2.0", "@semantic-release/npm@13.2.1"),
    lockfile.replace("postcss-selector-parser@7.2.1", "postcss-selector-parser@7.2.2"),
    lockfile.replace('"tar": ["tar@8.1.7"', '"tar": ["tar@7.5.24"'),
    lockfile.replace('"npm/tar": ["tar@8.1.7"', '"npm/tar": ["tar@7.5.22"'),
    lockfile.replace('"tar": "^8.0.2"', '"tar": "*"'),
    `${lockfile}\n"other": ["other@1.0.0", "", { "dependencies": { "tar": "^7.5.24" } }],`,
    lockfile.replace("@npmcli/query@5.0.0", "@npmcli/query@5.0.1"),
    `${lockfile}\n"postcss-selector-parser": ["postcss-selector-parser@7.1.4", "", {}],`,
    lockfile.replace('"http-cache-semantics": "^4.1.1"', '"http-cache-semantics": "*"'),
    `${lockfile}\n"other/braces": ["braces@3.0.3", "", {}],`,
    `${lockfile}\n"other": ["other@1.0.0", "", { "dependencies": { "braces": "^3.0.3" } }],`,
  ]) {
    assert.throws(() => validateDependencyBoundary(packageJson, changed), /review|changed/);
  }
});

test("rejects direct and transitive runtime paths to reviewed tooling", () => {
  for (const name of ["braces", "http-cache-semantics", "postcss-selector-parser", "glob", "minimatch", "picomatch", "tar"]) {
    assert.throws(() => validateDependencyBoundary({ ...packageJson, dependencies: { [name]: "*" } }, lockfile), /runtime|transitive/);
    assert.throws(() => validateDependencyBoundary({ ...packageJson, devDependencies: { ...packageJson.devDependencies, [name]: "*" } }, lockfile), /transitive/);
  }
  for (const field of ["dependencies", "optionalDependencies"]) {
    const runtimeLock = `${lockfile}\n"runtime": ["runtime@1.0.0", "", { "${field}": { "micromatch": "^4.0.8" } }],`;
    assert.throws(() => validateDependencyBoundary({ ...packageJson, dependencies: { runtime: "1.0.0" } }, runtimeLock), /runtime/);
  }
  assert.throws(() => validateDependencyBoundary({ ...packageJson, dependencies: { missing: "1.0.0" } }, lockfile), /resolve/);
  assert.doesNotThrow(() => validateDependencyBoundary({ ...packageJson, dependencies: { safe: "1.0.0" } }, `${lockfile}\n"safe": ["safe@1.0.0", "", {}],`));
});

test("rejects the bundled npm parser entering the runtime graph", () => {
  for (const field of ["dependencies", "optionalDependencies"]) {
    assert.throws(
      () => validateDependencyBoundary(
        { ...packageJson, dependencies: { runtime: "1.0.0" } },
        `${lockfile}\n"runtime": ["runtime@1.0.0", "", { "${field}": { "@semantic-release/npm": "*" } }],`,
      ),
      /runtime dependency graph/,
    );
  }
});

test("resolves scoped runtime packages without treating a scope as a parent", () => {
  const scopedLock = `${lockfile}
"@probe/runtime": ["@probe/runtime@1.0.0", "", { "dependencies": { "micromatch": "^4.0.8" } }],
"@probe/micromatch": ["safe@1.0.0", "", {}],
`;
  assert.throws(() => validateDependencyBoundary({ ...packageJson, dependencies: { "@probe/runtime": "1.0.0" } }, scopedLock), /runtime/);
});

test("includes required runtime peers and permits uninstalled optional peers", () => {
  const peerLock = `${lockfile}\n"runtime": ["runtime@1.0.0", "", { "peerDependencies": { "micromatch": "^4.0.8" } }],`;
  const runtimePackage = { ...packageJson, dependencies: { runtime: "1.0.0" } };
  assert.throws(() => validateDependencyBoundary(runtimePackage, peerLock), /runtime/);
  assert.doesNotThrow(() => validateDependencyBoundary(runtimePackage, `${lockfile}\n"runtime": ["runtime@1.0.0", "", { "peerDependencies": { "absent": "*" }, "optionalPeers": ["absent"] }],`));
});

test("traces Git dependency metadata and fails closed on unsupported lockfile formatting", () => {
  const gitLock = `${lockfile}\n"runtime": ["runtime@github:owner/runtime#1234567", { "dependencies": { "micromatch": "^4.0.8" } }, "runtime-1234567"],`;
  assert.throws(() => validateDependencyBoundary({ ...packageJson, dependencies: { runtime: "*" } }, gitLock), /runtime/);
  assert.throws(() => validateDependencyBoundary(packageJson, `${lockfile}\n"new-consumer": [\n"new-consumer@1.0.0", "", {}],`), /lockfile/);
});

test("installed official CJS/ESM tooling enforces resource budgets", async () => {
  for (const format of ["commonjs", "esm"]) {
    const { GlobWalker } = await import(`../node_modules/glob/dist/${format}/walker.js`);
    assert.doesNotThrow(() => validateGlobAbortHandling(GlobWalker));
    const { Ignore } = await import(`../node_modules/glob/dist/${format}/ignore.js`);
    assert.doesNotThrow(() => validateGlobIgnoreBraceLimit(Ignore));
    const { Minimatch } = await import(`../node_modules/minimatch/dist/${format}/index.js`);
    assert.doesNotThrow(() => validateMinimatchPatternLimit(Minimatch));
  }
});

test("rejects glob ignore patterns that bypass braceExpandMax", () => {
  class UnboundedIgnore {
    constructor(patterns) {
      this.relative = patterns.flatMap(() => ["1", "2", "3", "4", "5"]);
    }
  }
  class BrokenIgnore {
    constructor() {
      this.relative = [];
    }
  }
  assert.throws(() => validateGlobIgnoreBraceLimit(UnboundedIgnore), /braceExpandMax/);
  assert.throws(() => validateGlobIgnoreBraceLimit(BrokenIgnore), /ordinary ignore/);
});

test("rejects minimatch that truncates or compares over-budget pattern sets", async () => {
  const { Minimatch } = await import("../node_modules/minimatch/dist/esm/index.js");
  class TruncatingMinimatch extends Minimatch {
    firstPhasePreProcess(globParts) {
      return globParts.length > 1 ? globParts.slice(0, 2) : super.firstPhasePreProcess(globParts);
    }
  }
  class QuadraticMinimatch extends Minimatch {
    secondPhasePreProcess(globParts) {
      return globParts.length > 3 ? globParts.slice(0, -1) : super.secondPhasePreProcess(globParts);
    }
  }
  assert.throws(() => validateMinimatchPatternLimit(TruncatingMinimatch), /unbounded pattern expansion/);
  assert.throws(() => validateMinimatchPatternLimit(QuadraticMinimatch), /unbounded pattern comparisons/);
});
