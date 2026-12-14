import { handleApi } from '../../cloudflare/api-lib/handler.js';

export async function onRequest(context) {
  return handleApi(context.request, context.env);
}
