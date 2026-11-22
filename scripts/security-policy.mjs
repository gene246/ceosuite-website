// One baseline for local preview and the static hosting blueprint.
// Inline styles remain necessary for recovered layouts and animation geometry.
export const csp = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; media-src 'self' blob:; connect-src 'self'; frame-src 'self' https://www.google.com https://maps.google.com https://my.matterport.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'";
export const securityHeaders = {
  'Content-Security-Policy': csp,
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
};
