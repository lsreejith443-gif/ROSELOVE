import {createCycle} from './cycle.mjs';
import schedule from './letters.json';

const letterAt = createCycle(schedule);

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === '/api/daily-letter') {
      if (!['GET', 'HEAD'].includes(request.method)) {
        return new Response(null, {status: 405, headers: {Allow: 'GET, HEAD'}});
      }
      const headers = {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff'
      };
      return new Response(request.method === 'HEAD' ? null : JSON.stringify(letterAt()), {headers});
    }
    return env.ASSETS.fetch(request);
  }
};
