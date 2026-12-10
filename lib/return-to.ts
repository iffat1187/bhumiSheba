export function returnTo(value: string | undefined) {
  if (
    !value ||
    !/^\/(app|account|admin|moderator|guides)(\/|\?|$)/.test(value) ||
    /[\\\r\n]/.test(value)
  )
    return "/app";
  const url = new URL(value, "https://return.invalid");
  return url.origin === "https://return.invalid"
    ? url.pathname + url.search
    : "/app";
}
