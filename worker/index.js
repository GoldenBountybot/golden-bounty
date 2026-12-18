import { handleApi } from '../cloudflare/api-lib/handler.js';

// Static media (banners, nav art, icons, fonts, video, hashed build files) is
// cached at the edge and in the browser. The default asset headers
// (`max-age=0, must-revalidate`) made every app open re-download the banners
// and the nav GIF before they could paint.
const MEDIA = /\.(?:png|jpe?g|webp|avif|gif|svg|ico|mp4|webm|woff2?|ttf|otf)$/i;

async function serveAsset(request, env) {
  const url = new URL(request.url);
  const res = await env.ASSETS.fetch(request);
  const hashed = url.pathname.indexOf('/assets/') === 0;
  if (!res.ok || (!hashed && !MEDIA.test(url.pathname))) return res;
  const headers = new Headers(res.headers);
  headers.set(
    'cache-control',
    hashed
      ? 'public, max-age=31536000, immutable'
      : 'public, max-age=86400, stale-while-revalidate=604800'
  );
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api' || url.pathname.indexOf('/api/') === 0) {
      return handleApi(request, env);
    }
    return serveAsset(request, env);
  },
};
