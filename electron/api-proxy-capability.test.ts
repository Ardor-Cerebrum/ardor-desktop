import { describe, expect, test } from "bun:test";
import { API_PROXY_ORIGIN_ARGUMENT, readApiProxyOrigin } from "./api-proxy-capability";

describe("native API proxy capability", () => {
  test("advertises exactly the validated API origin passed by the main process", () => {
    expect(readApiProxyOrigin(["electron", `${API_PROXY_ORIGIN_ARGUMENT}https://stage.test`])).toBe("https://stage.test");
    expect(readApiProxyOrigin([`${API_PROXY_ORIGIN_ARGUMENT}http://127.0.0.1:1234`])).toBe("http://127.0.0.1:1234");
  });

  test.each([
    [], ["https://stage.test"],
    [`${API_PROXY_ORIGIN_ARGUMENT}`],
    [`${API_PROXY_ORIGIN_ARGUMENT}not a URL`],
    [`${API_PROXY_ORIGIN_ARGUMENT}file:///tmp`],
    [`${API_PROXY_ORIGIN_ARGUMENT}https://user:password@stage.test`],
    [`${API_PROXY_ORIGIN_ARGUMENT}https://stage.test/path`],
    [`${API_PROXY_ORIGIN_ARGUMENT}https://stage.test?query=1`],
    [`${API_PROXY_ORIGIN_ARGUMENT}https://stage.test#hash`],
    [`${API_PROXY_ORIGIN_ARGUMENT}https://stage.test`, `${API_PROXY_ORIGIN_ARGUMENT}https://other.test`],
  ].map((args) => ({ args })))("rejects absent, malformed or ambiguous origin arguments (%j)", ({ args }) => {
    expect(readApiProxyOrigin(args)).toBeUndefined();
  });
});
