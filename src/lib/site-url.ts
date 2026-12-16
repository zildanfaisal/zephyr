import "server-only";

export function getSiteUrl(): URL {
  const value = process.env.SITE_URL?.trim();
  if (!value) {
    throw new Error("SITE_URL must be set to the public site origin.");
  }

  const url = new URL(value);
  if (
    (url.protocol !== "http:" && url.protocol !== "https:") ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error("SITE_URL must be an HTTP(S) origin without a path.");
  }

  return url;
}
