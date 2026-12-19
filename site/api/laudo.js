// Vercel Serverless Function: GET /api/laudo?c=<código>
// Busca no servidor do CVT Monitor o resumo público de um laudo do câmbio, para a página laudo.html.
// Precisa de CVT_SERVER nas variáveis de ambiente da Vercel (o mesmo do /api/download).
const CODE_RE = /^[23456789A-HJ-NP-Z]{8}$/;

module.exports = async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store'); // laudo apagado some na hora
  res.setHeader('X-Robots-Tag', 'noindex');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).send('');
  }
  const server = process.env.CVT_SERVER;
  if (!server) return res.status(503).json({ error: 'not_configured' });
  const code = String((req.query && req.query.c) || '').toUpperCase().replace(/[\s-]/g, '');
  if (!CODE_RE.test(code)) return res.status(404).json({ error: 'not_found' });
  try {
    const r = await fetch(server.replace(/\/+$/, '') + '/v1/laudo/' + code, { signal: AbortSignal.timeout(6000) });
    const body = await r.text();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.status(r.status).send(body);
  } catch (e) {
    console.error('laudo:', e && e.message);
    return res.status(502).json({ error: 'server_unavailable' });
  }
};
