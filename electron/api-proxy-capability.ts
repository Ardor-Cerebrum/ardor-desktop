export const API_PROXY_ORIGIN_ARGUMENT = "--ardor-api-proxy-origin=";

export function readApiProxyOrigin(args: readonly string[]): string | undefined {
  const values = args.filter((arg) => arg.startsWith(API_PROXY_ORIGIN_ARGUMENT));
  if (values.length !== 1) {
    return undefined;
  }
  const value = values[0].slice(API_PROXY_ORIGIN_ARGUMENT.length);
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && url.origin === value ? value : undefined;
  } catch {
    return undefined;
  }
}
