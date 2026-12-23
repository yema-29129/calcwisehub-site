// Cloudflare Pages Middleware:
// Ensure preview/mirror domains (e.g. *.pages.dev) always emit X-Robots-Tag: noindex, nofollow
// while preserving full indexability on the canonical domain https://calcwisehub.com.
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const response = await context.next();

  if (url.hostname !== "calcwisehub.com") {
    const headers = new Headers(response.headers);
    headers.set("X-Robots-Tag", "noindex, nofollow");
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  return response;
}
