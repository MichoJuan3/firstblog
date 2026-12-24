export const prerender = true;

export function GET() {
  const body = `self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil(self.registration.unregister());
});`;
  return new Response(body, { headers: { 'Content-Type': 'application/javascript', 'Cache-Control': 'no-cache' } });
}
