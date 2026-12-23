// Same backend as the storefront. Return only the two-letter country code.
export const config = { runtime: 'edge' };

export default function handler(request) {
  const headers = { 'Cache-Control': 'private, no-store', Vary: 'Origin' };
  const origin = request.headers.get('origin');
  if (['https://cozycoloringchaos.com', 'https://www.cozycoloringchaos.com'].includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  if (request.method !== 'GET') {
    return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET' } });
  }
  const code = request.headers.get('x-vercel-ip-country');
  return Response.json({ country: /^[A-Z]{2}$/.test(code) ? code : null }, { headers });
}
