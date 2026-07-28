export type HttpUrl = `http://${string}` | `https://${string}`;
export type ContactUrl = HttpUrl | `mailto:${string}`;

export function isSafeExternalUrl(
  value: string | null | undefined,
): value is HttpUrl {
  if (!value) return false;

  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isSafeContactUrl(
  value: string | null | undefined,
): value is ContactUrl {
  if (!value) return false;

  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' || url.protocol === 'mailto:';
  } catch {
    return false;
  }
}
