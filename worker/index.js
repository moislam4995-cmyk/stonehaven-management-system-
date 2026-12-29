const json = (data, status = 200, origin = '*') => new Response(JSON.stringify(data), {
  status,
  headers: {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'GET, OPTIONS',
    'access-control-allow-headers': 'content-type, authorization'
  }
});

export default {
  async fetch(request, env) {
    const origin = env.APP_ORIGIN || 'null';
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'access-control-allow-origin': origin,
          'access-control-allow-methods': 'GET, OPTIONS',
          'access-control-allow-headers': 'content-type, authorization',
          'access-control-max-age': '86400'
        }
      });
    }

    if (url.pathname === '/health' && request.method === 'GET') {
      let database = 'not_configured';
      if (env.DB) {
        try {
          await env.DB.prepare('SELECT 1 AS ok').first();
          database = 'connected';
        } catch {
          database = 'unavailable';
        }
      }
      return json({
        service: 'Stonehaven Management System API',
        status: database === 'connected' ? 'online' : 'setup_required',
        database,
        environment: env.APP_ENV || 'development',
        timestamp: new Date().toISOString()
      }, 200, origin);
    }

    if (url.pathname === '/api/status' && request.method === 'GET') {
      if (!env.DB) return json({ error: 'Database binding is not configured.' }, 503, origin);
      try {
        const result = await env.DB.prepare(
          "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name"
        ).all();
        return json({
          status: 'ready',
          tables: (result.results || []).map(row => row.name),
          table_count: (result.results || []).length
        }, 200, origin);
      } catch {
        return json({ error: 'Database is not initialised. Apply the migrations first.' }, 503, origin);
      }
    }

    return json({ error: 'Not found.' }, 404, origin);
  }
};
