import { handleApi } from '../cloudflare/api-lib/handler.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api' || url.pathname.indexOf('/api/') === 0) {
      return handleApi(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
