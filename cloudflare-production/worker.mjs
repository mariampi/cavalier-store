export default { async fetch(request, env) {
  const url = new URL(request.url);
  const live = ['candyscavaliers.com','www.candyscavaliers.com'].includes(url.hostname);
  if (url.protocol === 'http:') { url.protocol='https:'; return Response.redirect(url,301); }
  if (url.hostname === 'www.candyscavaliers.com') { url.hostname='candyscavaliers.com'; return Response.redirect(url,301); }
  if (url.pathname === '/') url.pathname='/index.html';
  const asset = await env.ASSETS.fetch(new Request(url, request));
  const headers = new Headers(asset.headers);
  headers.set('X-Content-Type-Options','nosniff');
  headers.set('Referrer-Policy','strict-origin-when-cross-origin');
  if (!live) headers.set('X-Robots-Tag','noindex, nofollow');
  return new Response(asset.body,{status:asset.status,statusText:asset.statusText,headers});
}};