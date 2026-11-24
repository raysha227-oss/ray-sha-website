import handler from "vinext/server/fetch-handler";

const worker = {
  async fetch(
    request: Request,
    env: Cloudflare.Env,
    context: ExecutionContext,
  ): Promise<Response> {
    const url = new URL(request.url);
    const secure = url.protocol === "https:";
    const nonce = crypto.randomUUID();
    const policy = [
      "default-src 'none'",
      `script-src 'self' 'nonce-${nonce}'`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "font-src 'self'",
      "connect-src 'self'",
      "media-src 'self'",
      "base-uri 'none'",
      "form-action 'none'",
      "frame-ancestors 'none'",
    ].join("; ");

    let response: Response;
    if (request.method !== "GET" && request.method !== "HEAD") {
      response = new Response("Method Not Allowed", {
        status: 405,
        headers: { Allow: "GET, HEAD" },
      });
    } else {
      try {
        const pathname = decodeURIComponent(url.pathname);
        if (
          /(?:^|\/)\./.test(pathname) ||
          /[\\%]/.test(pathname) ||
          /\.(?:map|md)$/i.test(pathname) ||
          /^\/(?:_next\/image|_vinext)(?:\/|$)/i.test(pathname)
        ) {
          response = new Response("Not Found", { status: 404 });
        } else if (pathname.startsWith("/_next/static/")) {
          response = await env.ASSETS.fetch(request);
        } else {
          const headers = new Headers(request.headers);
          headers.set("Content-Security-Policy", policy);
          response = await handler.fetch(
            new Request(request, { headers }),
            env,
            context,
          );
        }
      } catch (error) {
        const malformedPath = error instanceof URIError;
        if (!malformedPath) console.error("Portfolio request failed");
        response = new Response(
          malformedPath ? "Bad Request" : "Internal Server Error",
          { status: malformedPath ? 400 : 500 },
        );
      }
    }

    const headers = new Headers(response.headers);
    headers.set("Content-Security-Policy", policy);
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("X-Frame-Options", "DENY");
    headers.set("Referrer-Policy", "no-referrer");
    headers.set(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=()",
    );
    headers.set("Cross-Origin-Resource-Policy", "same-origin");
    headers.set("X-Robots-Tag", "noindex, nofollow");
    headers.delete("X-Powered-By");
    if (secure) headers.set("Strict-Transport-Security", "max-age=31536000");
    if (
      response.status >= 400 ||
      headers.get("content-type")?.includes("text/html")
    ) {
      headers.set("Cache-Control", "no-store");
      headers.delete("ETag");
      headers.delete("Last-Modified");
    }

    return new Response(request.method === "HEAD" ? null : response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};

export default worker;
