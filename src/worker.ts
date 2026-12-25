import astro from '@astrojs/cloudflare/entrypoints/server';
import { app } from './app';

export default {
  fetch(request: Request, env: Parameters<typeof app.fetch>[1], context: ExecutionContext) {
    const path = new URL(request.url).pathname;
    if (path.startsWith('/api/') || path.startsWith('/events/')) {
      return app.fetch(request, env, context);
    }
    return astro.fetch(request, env, context);
  },
};
