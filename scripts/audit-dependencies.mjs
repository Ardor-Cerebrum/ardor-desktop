import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { validateInstalledPicomatch } from "./picomatch-security.mjs";

// NOTE: Reviewed 2026-12-16: npm 11.21.3 and 12.2.3 still bundle glob 13.0.6 and
// minimatch 10.2.5. Recheck upstream within two weeks; neither package reaches the
// runtime graph.
export const AUDIT_REVIEW_DATE = "2026-12-30";

// SECURITY(ARD-4253): npm still bundles tar 7, and these advisories are fixed only in
// 8.x. The project graph uses tar 8 through node-gyp 13.2, so only npm's bundle is
// excepted. Remove when npm bundles tar 8; otherwise review before AUDIT_REVIEW_DATE.
// Drop the node-gyp override once @electron/rebuild accepts node-gyp 13.
const TAR_7_ADVISORIES = [
  "https://github.com/advisories/GHSA-25mm-r35j-6hgm",
  "https://github.com/advisories/GHSA-wpwg-r92p-fjjh",
  "https://github.com/advisories/GHSA-rgjp-p5j7-w36x",
  "https://github.com/advisories/GHSA-qv2w-fc3h-pm27",
  "https://github.com/advisories/GHSA-p96f-8xj2-g85p",
  "https://github.com/advisories/GHSA-mpg7-vg3p-wc3m",
  "https://github.com/advisories/GHSA-mhqm-9wj8-w7r4",
  "https://github.com/advisories/GHSA-jmj2-9c5q-vw73",
  "https://github.com/advisories/GHSA-hqgx-p3r3-2cfg",
  "https://github.com/advisories/GHSA-gvrf-jx37-rjv5",
  "https://github.com/advisories/GHSA-6wwr-g865-f46r",
  "https://github.com/advisories/GHSA-4pf9-5fpx-xmr6",
  "https://github.com/advisories/GHSA-3wwj-8j6r-q339",
  "https://github.com/advisories/GHSA-98v3-7xjr-fg83",
  "https://github.com/advisories/GHSA-ffhw-4r4q-5cwv",
  "https://github.com/advisories/GHSA-7c32-79xj-j3jp",
  "https://github.com/advisories/GHSA-72fp-85cc-g945",
  "https://github.com/advisories/GHSA-xm6h-2993-3ch9",
  "https://github.com/advisories/GHSA-9hmx-4f52-v64x",
  "https://github.com/advisories/GHSA-343g-5v7x-x325",
  "https://github.com/advisories/GHSA-5qxq-cgm8-6j7r",
  "https://github.com/advisories/GHSA-9239-v992-p74f",
];

// SECURITY(ARD-4322): GHSA-rwwr-mcmf-whxp is unbounded recursion in plist's
// `parseBinary`, listed for every version below 5.0.1. plist 3.1.1 has no binary
// parser, which validatePlistWithoutBinaryParser checks on the installed copy. Its
// only consumers are macOS packaging and signing tooling, which REVIEWED_TOOLING
// pins and keeps out of the runtime graph. plist 5 cannot be forced: it has no
// default export, which those consumers import. Remove when they move to plist 5.0.1+;
// otherwise review before AUDIT_REVIEW_DATE.
const PLIST_BINARY_RECURSION_ADVISORY = "https://github.com/advisories/GHSA-rwwr-mcmf-whxp";

// SECURITY(ARD-4322): GHSA-fc4x-77cm-c82f is code injection through promzard's
// context property names, with no fixed release. The only copy is bundled in npm and
// serves `npm init`; the release runs only `npm version`. Remove when npm bundles a
// fixed promzard; otherwise review before AUDIT_REVIEW_DATE.
const PROMZARD_CONTEXT_INJECTION_ADVISORY = "https://github.com/advisories/GHSA-fc4x-77cm-c82f";

// SECURITY(ARD-3833): Apart from the two above, the resolved graph must stay
// advisory-free. The picomatch patches stay verified below; npm's real bundle is
// audited separately.
const APPROVED_ADVISORIES = new Map([
  ["plist", new Set([PLIST_BINARY_RECURSION_ADVISORY])],
  ["promzard", new Set([PROMZARD_CONTEXT_INJECTION_ADVISORY])],
]);

// SECURITY: Only npm 11.21.2's public bundle is excepted. The release uses local
// `npm version` with publishing, workspaces, lifecycle scripts and network access
// disabled; it accepts no untrusted glob patterns or IP addresses and opens no
// HTTP/SSE/WebSocket connections. npm cannot enter the runtime graph or app.asar.
// Audit the real bundle because Bun overrides do not replace bundled files.
// Remove these exceptions when official npm includes the fixes; otherwise review
// before AUDIT_REVIEW_DATE or whenever the release invocation/bundle changes.
const NPM_BUNDLE_ADVISORIES = new Map([
  ["promzard", new Set([PROMZARD_CONTEXT_INJECTION_ADVISORY])],
  // NOTE(ARD-4357): slow parsing of crafted selectors, fixed in 7.1.8. npm 11.21.3 and
  // 12.2.3 still bundle 7.1.6. Only `npm query` and `npm sbom` parse selectors from
  // outside; the release runs neither.
  ["postcss-selector-parser", new Set(["https://github.com/advisories/GHSA-67xj-gfww-g738"])],
  ["glob", new Set([
    "https://github.com/advisories/GHSA-3g3m-2fjr-6pw4",
    "https://github.com/advisories/GHSA-qxr8-q827-836c",
  ])],
  ["minimatch", new Set([
    "https://github.com/advisories/GHSA-g3hv-75wg-m249",
    "https://github.com/advisories/GHSA-c859-jr93-m5j4",
  ])],
  // NOTE: npm 11.21.2 bundles tar 7.5.22, which also misses the 7.5.24 fix.
  ["tar", new Set([...TAR_7_ADVISORIES, "https://github.com/advisories/GHSA-ph3c-p786-j4rp"])],
]);

// NOTE: SHA-256 of sorted name -> versions JSON from the untouched public
// https://registry.npmjs.org/npm/-/npm-11.21.2.tgz (141 bundled packages).
// Check locally before submitting to the public registry: a changed/private
// package inventory must never silently enter this narrowly scoped audit.
const NPM_BUNDLE_MANIFEST_SHA256 = "abbc15c1d2148a700042bb73ae306604a7ae9df658f8c44ee638d494c8bc669e";

// SECURITY: Preserve the exact build/release-only consumers even after findings
// disappear from the registry. Patched picomatch is also used by Sparkle tooling.
const REVIEWED_TOOLING = new Map([
  ["picomatch", {
    entries: [["picomatch", "picomatch@2.3.2"], ["npm/picomatch", "picomatch@4.0.7"], ["tinyglobby/picomatch", "picomatch@4.0.7"]],
    consumers: [
      ["fdir", "fdir@6.5.0", "^3 || ^4", "peerDependencies", true],
      ["micromatch", "micromatch@4.0.8", "^2.3.1"],
      ["tinyglobby", "tinyglobby@0.2.17", "^4.0.4"],
      ["npm/fdir", "fdir@6.5.0", "^3 || ^4", "peerDependencies", true],
      ["npm/tinyglobby", "tinyglobby@0.2.17", "^4.0.4"],
    ],
  }],
  ["glob", {
    entries: [
      ["glob", "glob@14.0.7"],
      ["commitizen/glob", "glob@7.2.3"],
      ["npm/glob", "glob@14.0.7"],
      ["rimraf/glob", "glob@7.2.3"],
      ["electron-winstaller/@electron/asar/glob", "glob@7.2.3"],
    ],
    consumers: [
      ["@electron/asar", "@electron/asar@4.3.1", "^13.0.2"],
      ["commitizen", "commitizen@4.3.2", "7.2.3"],
      ["npm", "npm@11.21.2", "^13.0.6"],
      ["rimraf", "rimraf@2.6.3", "^7.1.3"],
      ["electron-winstaller/@electron/asar", "@electron/asar@3.4.1", "^7.1.6"],
      ["npm/@npmcli/map-workspaces", "@npmcli/map-workspaces@5.0.3", "^13.0.0"],
      ["npm/@npmcli/package-json", "@npmcli/package-json@7.0.5", "^13.0.0"],
      ["npm/cacache", "cacache@20.0.4", "^13.0.0"],
    ],
  }],
  ["minimatch", {
    entries: [
      ["minimatch", "minimatch@11.0.10"],
      ["npm/minimatch", "minimatch@11.0.10"],
      ["commitizen/glob/minimatch", "minimatch@3.1.5"],
      ["electron-winstaller/@electron/asar/minimatch", "minimatch@3.1.5"],
      ["rimraf/glob/minimatch", "minimatch@3.1.5"],
    ],
    consumers: [
      ["@electron/asar", "@electron/asar@4.3.1", "^10.0.1"],
      ["glob", "glob@14.0.7", "^11.0.5"],
      ["npm", "npm@11.21.2", "^10.2.5"],
      ["commitizen/glob", "glob@7.2.3", "^3.1.1"],
      ["electron-winstaller/@electron/asar", "@electron/asar@3.4.1", "^3.0.4"],
      ["npm/@npmcli/arborist", "@npmcli/arborist@9.9.3", "^10.0.3"],
      ["npm/@npmcli/map-workspaces", "@npmcli/map-workspaces@5.0.3", "^10.0.3"],
      ["npm/@tufjs/models", "@tufjs/models@4.1.0", "^10.1.1"],
      ["npm/glob", "glob@14.0.7", "^11.0.5"],
      ["npm/ignore-walk", "ignore-walk@8.0.0", "^10.0.3"],
      ["npm/libnpmdiff", "libnpmdiff@8.1.14", "^10.0.3"],
      ["rimraf/glob", "glob@7.2.3", "^3.1.1"],
      ["electron-winstaller/@electron/asar/glob", "glob@7.2.3", "^3.1.1"],
    ],
  }],
  ["tar", {
    entries: [
      ["tar", "tar@8.1.7"],
      ["npm/tar", "tar@8.1.7"],
    ],
    consumers: [
      ["node-gyp", "node-gyp@13.2.0", "^8.0.2"],
      ["npm", "npm@11.21.2", "^7.5.22"],
      ["npm/libnpmdiff", "libnpmdiff@8.1.14", "^7.5.1"],
      ["npm/node-gyp", "node-gyp@13.2.0", "^8.0.2"],
      ["npm/pacote", "pacote@21.5.2", "^7.4.3"],
    ],
  }],
  ["plist", {
    entries: [
      ["plist", "plist@3.1.1"],
    ],
    consumers: [
      ["@electron/osx-sign", "@electron/osx-sign@2.7.2", "^3.0.5"],
      ["@electron/packager", "@electron/packager@20.3.0", "^3.1.0"],
      ["@electron/universal", "@electron/universal@3.0.6", "^3.1.0"],
    ],
  }],
  ["promzard", {
    entries: [
      ["npm/promzard", "promzard@3.0.1"],
    ],
    consumers: [
      ["npm/init-package-json", "init-package-json@8.2.5", "^3.0.1"],
    ],
  }],
  ["braces", {
    entries: [
      ["braces", "braces@3.0.3"],
    ],
    consumers: [
      ["micromatch", "micromatch@4.0.8", "^3.0.3"],
    ],
  }],
  ["http-cache-semantics", {
    entries: [
      ["npm/http-cache-semantics", "http-cache-semantics@4.3.0"],
    ],
    consumers: [
      ["npm/make-fetch-happen", "make-fetch-happen@15.0.6", "^4.1.1"],
    ],
  }],
  ["npm", {
    entries: [
      ["npm", "npm@11.21.2"],
    ],
    consumers: [
      ["@semantic-release/npm", "@semantic-release/npm@13.2.0", "^11.6.2"],
    ],
  }],
  ["postcss-selector-parser", {
    entries: [
      ["npm/postcss-selector-parser", "postcss-selector-parser@7.2.1"],
    ],
    consumers: [
      ["npm/@npmcli/query", "@npmcli/query@5.0.0", "^7.0.0"],
    ],
  }],
]);

function invariant(condition, message) {
  if (!condition) throw new Error(message);
}

export function validateAuditReport(report, now = new Date()) {
  validateReviewDate(now);
  validateFindingSet(report, APPROVED_ADVISORIES);
}

export function validateNpmBundleAuditReport(report, now = new Date()) {
  validateReviewDate(now);
  validateFindingSet(report, NPM_BUNDLE_ADVISORIES);
}

function validateReviewDate(now) {
  invariant(now instanceof Date && !Number.isNaN(now.valueOf()), "Invalid audit validation date");
  invariant(
    now.toISOString().slice(0, 10) < AUDIT_REVIEW_DATE,
    `The dependency exception expired on ${AUDIT_REVIEW_DATE}; review upstream before extending it`,
  );
}

function validateFindingSet(report, approvedAdvisories) {
  invariant(report && typeof report === "object" && !Array.isArray(report), "Audit output must be an object");

  const packageNames = Object.keys(report);
  const expectedPackages = [...approvedAdvisories.keys()].join(", ") || "none";
  const observedPackages = packageNames.join(", ") || "none";
  invariant(
    packageNames.length === approvedAdvisories.size && packageNames.every((name) => approvedAdvisories.has(name)),
    `The dependency audit finding set changed (expected: ${expectedPackages}; got: ${observedPackages}); review the exception`,
  );
  for (const [name, approved] of approvedAdvisories) {
    const advisories = report[name];
    invariant(Array.isArray(advisories) && advisories.length === approved.size, `Unexpected ${name} advisory set`);
    invariant(
      advisories.every((advisory) => approved.has(advisory?.url)) &&
        new Set(advisories.map((advisory) => advisory.url)).size === approved.size,
      `Unapproved ${name} advisory set`,
    );
  }
}

export function validateGlobAbortHandling(GlobWalker) {
  const message = "Installed glob continues traversal after abort; upgrade the official dependency";
  for (const method of ["walkCB", "walkCB2", "walkCBSync", "walkCB2Sync"]) {
    const walker = new GlobWalker([], null, { signal: AbortSignal.abort() });
    let callbacks = 0;
    const done = () => {
      callbacks++;
    };
    const processor = { processPatterns() { throw new Error(message); } };
    try {
      if (method === "walkCB2" || method === "walkCB2Sync") {
        walker[method](null, [], processor, done);
      } else {
        walker[method](null, [], done);
      }
    } catch {
      throw new Error(message);
    }
    invariant(callbacks === 1, message);
  }
}

export function validateGlobIgnoreBraceLimit(Ignore) {
  // SECURITY: GHSA-qxr8-q827-836c. Ignore patterns must inherit braceExpandMax
  // like ordinary patterns, or one `{1..N}` ignore entry expands without bound.
  const ignore = new Ignore(["{1..5}"], { braceExpandMax: 2 });
  invariant(ignore.relative.length > 0, "Installed glob no longer compiles ordinary ignore patterns");
  invariant(
    ignore.relative.length <= 2,
    "Installed glob expands ignore braces without braceExpandMax; upgrade the official dependency",
  );
}

export function validateMinimatchPatternLimit(Minimatch) {
  const matcher = new Minimatch("x", { optimizationLevel: 0, braceExpandMax: 2 });
  const pattern = () => ["**", "..", "a", "b"];
  const expanded = matcher.firstPhasePreProcess([pattern()]);
  invariant(expanded.length === 2, "Installed minimatch no longer preserves ordinary pattern expansion");
  // NOTE: minimatch 11.0.5+ rejects an over-budget `**/..` split instead of
  // returning a partial set that would match some paths and not others.
  for (const parts of [[pattern(), ["x"]], [pattern(), ["x"], ["y"]]]) {
    let rejected = false;
    try {
      matcher.firstPhasePreProcess(parts);
    } catch (error) {
      rejected = error instanceof RangeError;
    }
    invariant(rejected, "Installed minimatch has unbounded pattern expansion; upgrade the official dependency");
  }

  const covered = matcher.secondPhasePreProcess([["a", "*"], ["a", "b"], ["a", "*"]]);
  invariant(
    covered.length === 1 && covered[0].join("/") === "a/*",
    "Installed minimatch disabled ordinary preprocessing",
  );
  // NOTE: 400 distinct `*` positions x 401 rows exceeds minimatch's 100,000
  // comparison budget, so the covered all-`a` row must be kept, not compared.
  const width = 401;
  const starRows = Array.from({ length: 400 }, (_, index) =>
    Array.from({ length: width }, (_, column) => (column === index ? "*" : "a")));
  const largeSet = [...starRows, Array(width).fill("a")];
  invariant(
    matcher.secondPhasePreProcess(largeSet).length === largeSet.length,
    "Installed minimatch performs unbounded pattern comparisons; upgrade the official dependency",
  );
}

export function validatePlistWithoutBinaryParser(plist) {
  invariant(typeof plist?.parse === "function", "Installed plist no longer parses XML property lists");
  invariant(
    !("parseBinary" in plist),
    "Installed plist has a binary parser; upgrade to 5.0.1+ and remove the plist exception",
  );
}

async function validateInstalledTooling(root) {
  await validateInstalledPicomatch(root);
  const { default: plist } = await import(pathToFileURL(resolve(root, "node_modules/plist/index.js")));
  validatePlistWithoutBinaryParser(plist);
  for (const format of ["commonjs", "esm"]) {
    const { GlobWalker } = await import(pathToFileURL(resolve(root, `node_modules/glob/dist/${format}/walker.js`)));
    validateGlobAbortHandling(GlobWalker);
    const { Ignore } = await import(pathToFileURL(resolve(root, `node_modules/glob/dist/${format}/ignore.js`)));
    validateGlobIgnoreBraceLimit(Ignore);
    const { Minimatch } = await import(pathToFileURL(resolve(root, `node_modules/minimatch/dist/${format}/index.js`)));
    validateMinimatchPatternLimit(Minimatch);
  }
}

export function validateNpmBundle(manifest) {
  invariant(manifest && typeof manifest === "object" && !Array.isArray(manifest), "Invalid npm bundle manifest");
  // ASCII ordering matches the published manifest, independent of the host locale.
  const sorted = Object.fromEntries(Object.keys(manifest).sort().map((name) => [name, [...manifest[name]].sort()]));
  invariant(
    createHash("sha256").update(JSON.stringify(sorted)).digest("hex") === NPM_BUNDLE_MANIFEST_SHA256,
    "npm's installed bundle changed; review the exception before querying the registry",
  );
  return sorted;
}

export function validateNpmReleaseBoundary(packageJson, releaseConfig) {
  invariant(packageJson.private === true && !packageJson.workspaces, "npm release must remain private and without workspaces");
  invariant(
    ["preversion", "version", "postversion"].every((name) => !packageJson.scripts?.[name]),
    "npm version lifecycle scripts changed; review the exception",
  );
  const plugins = releaseConfig.plugins.filter((plugin) => plugin === "@semantic-release/npm" ||
    (Array.isArray(plugin) && plugin[0] === "@semantic-release/npm"));
  invariant(
    plugins.length === 1 && Array.isArray(plugins[0]) &&
      JSON.stringify(plugins[0][1]) === JSON.stringify({ npmPublish: false }),
    "npm release must only update the root version without publishing or packing",
  );
}

export function validateDependencyBoundary(packageJson, lockfile) {
  invariant(packageJson && typeof packageJson === "object", "package.json must be an object");
  invariant(typeof lockfile === "string", "bun.lock must be text");
  invariant(packageJson.devDependencies?.["@electron-forge/cli"], "Electron Forge must remain a dev dependency");
  invariant(!packageJson.dependencies?.["@electron-forge/cli"], "Electron Forge must not be a runtime dependency");
  validateToolingBoundary(packageJson, lockfile);
}

function validateToolingBoundary(packageJson, lockfile) {
  const packages = parseLockfilePackages(lockfile);
  for (const [name, reviewed] of REVIEWED_TOOLING) {
    invariant(
      !packageJson.dependencies?.[name] &&
        !packageJson.devDependencies?.[name] &&
        !packageJson.optionalDependencies?.[name],
      `${name} must remain transitive`,
    );
    const entries = [];
    const consumers = [];
    for (const [key, { identity, metadata }] of packages) {
      if (identity.startsWith(`${name}@`)) entries.push([key, identity]);
      for (const field of ["dependencies", "optionalDependencies", "peerDependencies"]) {
        const range = metadata?.[field]?.[name];
        if (!range) continue;
        consumers.push(field === "dependencies" ? [key, identity, range] :
          [key, identity, range, field, metadata.optionalPeers?.includes(name) === true]);
      }
    }
    invariant(JSON.stringify(entries) === JSON.stringify(reviewed.entries), `${name} versions or copies changed; review the exception`);
    invariant(JSON.stringify(consumers) === JSON.stringify(reviewed.consumers), `${name} dependency paths changed; review the exception`);
  }
  validateRuntimeDependencies(packageJson, packages);
}

function validateRuntimeDependencies(packageJson, packages) {
  const runtimeRoots = Object.keys({ ...packageJson.dependencies, ...packageJson.optionalDependencies });
  const pending = runtimeRoots.map((name) => resolveDependency(packages, "", name));
  // NOTE: Patched picomatch and tar also occur under Sparkle's node-gyp subtree. Their
  // exact consumers (and picomatch's installed patch) are checked separately.
  // Other build-only exceptions must still never enter the runtime graph.
  const reviewedNames = [...REVIEWED_TOOLING.keys()].filter(name => name !== "picomatch" && name !== "tar");
  const visited = new Set();
  while (pending.length > 0) {
    const key = pending.pop();
    if (visited.has(key)) continue;
    visited.add(key);
    const { identity, metadata } = packages.get(key);
    invariant(
      !reviewedNames.some((name) => identity.startsWith(`${name}@`)),
      `${identity} entered the runtime dependency graph`,
    );
    const requiredPeers = Object.fromEntries(
      Object.entries(metadata?.peerDependencies ?? {})
        .filter(([name]) => !metadata.optionalPeers?.includes(name)),
    );
    const dependencies = { ...requiredPeers, ...metadata?.dependencies, ...metadata?.optionalDependencies };
    for (const name of Object.keys(dependencies)) {
      pending.push(resolveDependency(packages, key, name));
    }
  }
}

function parseLockfilePackages(lockfile) {
  // Bun's text lockfile stores each package tuple on one line. Parse the tuples
  // as JSON so scoped/nested package identities and dependency edges stay intact.
  const packages = new Map();
  for (const [, key, tuple] of lockfile.matchAll(/^\s*"([^"]+)": (\[.*\]),?\s*$/gm)) {
    invariant(!packages.has(key), "Duplicate lockfile package; review the exception");
    const [identity, sourceOrMetadata, metadata] = JSON.parse(tuple);
    invariant(typeof identity === "string", "Invalid lockfile package identity");
    packages.set(key, {
      identity,
      metadata: typeof sourceOrMetadata === "object" ? sourceOrMetadata : metadata,
    });
  }
  const tupleCount = [...lockfile.matchAll(/^\s*"[^"]+":\s*\[/gm)].length;
  invariant(packages.size === tupleCount, "Unsupported lockfile package format; review the exception");
  return packages;
}

function resolveDependency(packages, parent, name) {
  const ancestors = parent.match(/(?:@[^/]+\/)?[^/]+/g) ?? [];
  while (ancestors.length > 0) {
    const candidate = `${ancestors.join("/")}/${name}`;
    if (packages.has(candidate)) return candidate;
    ancestors.pop();
  }
  invariant(packages.has(name), `Cannot resolve runtime dependency ${name}; review the exception`);
  return name;
}

function runAudit() {
  const result = spawnSync(process.execPath, ["audit", "--json"], {
    encoding: "utf8",
    env: { ...process.env, FORCE_COLOR: "0", NO_COLOR: "1" },
    maxBuffer: 10 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  invariant(result.status === 0 || result.status === 1, `bun audit failed: ${result.stderr.trim()}`);

  const output = result.stdout.replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, "");
  const jsonStart = output.indexOf("{");
  invariant(jsonStart >= 0, "bun audit did not return JSON findings");
  return JSON.parse(output.slice(jsonStart));
}

export async function readNpmBundle(root) {
  const bundlePath = resolve(root, "node_modules/npm/node_modules");
  const entries = await readdir(bundlePath, { recursive: true, withFileTypes: true });
  const manifest = new Map();
  for (const entry of entries) {
    if (!entry.isFile() || entry.name !== "package.json") continue;
    const parent = dirname(entry.parentPath);
    if (basename(parent) !== "node_modules" &&
      !(basename(parent).startsWith("@") && basename(dirname(parent)) === "node_modules")) continue;
    const { name, version } = JSON.parse(await readFile(resolve(entry.parentPath, entry.name), "utf8"));
    invariant(typeof name === "string" && typeof version === "string", "Invalid npm bundle package metadata");
    const versions = manifest.get(name) ?? new Set();
    versions.add(version);
    manifest.set(name, versions);
  }
  return validateNpmBundle(Object.fromEntries([...manifest].map(([name, versions]) => [name, [...versions]])));
}

async function auditNpmBundle(manifest) {
  const response = await fetch("https://registry.npmjs.org/-/npm/v1/security/advisories/bulk", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(manifest),
    signal: AbortSignal.timeout(30_000),
  });
  invariant(response.ok, `npm bundle audit failed: HTTP ${response.status}`);
  return response.json();
}

export async function main({ now = new Date() } = {}) {
  const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
  const [packageText, lockfile, releaseText, bundle] = await Promise.all([
    readFile(resolve(root, "package.json"), "utf8"),
    readFile(resolve(root, "bun.lock"), "utf8"),
    readFile(resolve(root, ".releaserc.json"), "utf8"),
    readNpmBundle(root),
  ]);
  const packageJson = JSON.parse(packageText);
  validateDependencyBoundary(packageJson, lockfile);
  validateNpmReleaseBoundary(packageJson, JSON.parse(releaseText));
  await validateInstalledTooling(root);
  validateAuditReport(runAudit(), now);
  validateNpmBundleAuditReport(await auditNpmBundle(bundle), now);
  console.log(`Dependency audit passed, including the public npm bundle; review build-only exceptions before ${AUDIT_REVIEW_DATE}.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(`Dependency audit failed: ${error.message}`);
    process.exitCode = 1;
  });
}
