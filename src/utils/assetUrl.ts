/**
 * Resolves root-relative local asset paths against Vite's configured base URL
 * so assets work both at "/" and under a GitHub Pages repository subpath.
 */
export function assetUrl(path: string): string {
  if (!path || /^(https?:|data:|blob:)/.test(path)) return path;
  const base = import.meta.env.BASE_URL || '/';
  return `${base}${path.replace(/^\/+/, '')}`;
}
