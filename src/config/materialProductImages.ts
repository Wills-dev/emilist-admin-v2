// Public Cloudinary upload accounts supplied in the product-list response.
export const MATERIAL_IMAGE_REMOTE_PATTERNS = ['dkdmwicti', 'dosndjvxd'].map(
  (account) => ({
    protocol: 'https' as const,
    hostname: 'res.cloudinary.com',
    port: '',
    pathname: `/${account}/image/upload/**`,
    search: '',
  }),
);

export function isMaterialProductImageUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      !url.username &&
      !url.password &&
      !url.hash &&
      MATERIAL_IMAGE_REMOTE_PATTERNS.some(
        (pattern) =>
          url.protocol === `${pattern.protocol}:` &&
          url.hostname === pattern.hostname &&
          url.port === pattern.port &&
          url.search === pattern.search &&
          url.pathname.startsWith(pattern.pathname.slice(0, -2)),
      )
    );
  } catch {
    return false;
  }
}
