import http from "node:http";
import https from "node:https";
import { brotliDecompressSync, gunzipSync, inflateSync } from "node:zlib";

export interface HttpTextOptions {
  method?: "GET" | "POST";
  headers?: Record<string, string>;
  body?: string;
  timeoutMs?: number;
  maxRedirects?: number;
}

export interface HttpTextResponse {
  status: number;
  text: string;
  url: string;
}

/**
 * Minimal server-side HTTP(S) text client built on node:http(s).
 * Uses IPv4 explicitly so it behaves consistently on machines where the
 * built-in fetch/undici happy-eyeballs path times out on some hosts.
 */
export function requestText(url: string, options: HttpTextOptions = {}): Promise<HttpTextResponse> {
  const { method = "GET", headers = {}, body, timeoutMs = 15000, maxRedirects = 4 } = options;

  return new Promise<HttpTextResponse>((resolve, reject) => {
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      reject(new Error("رابط غير صالح"));
      return;
    }
    const isHttps = parsed.protocol === "https:";
    const transport = isHttps ? https : http;

    const requestHeaders: Record<string, string> = { ...headers };
    if (!requestHeaders["Accept-Encoding"] && !requestHeaders["accept-encoding"]) {
      requestHeaders["Accept-Encoding"] = "gzip, deflate, br";
    }
    if (body !== undefined) {
      requestHeaders["Content-Length"] = String(Buffer.byteLength(body));
    }

    const req = transport.request(
      {
        protocol: parsed.protocol,
        hostname: parsed.hostname,
        port: parsed.port || (isHttps ? 443 : 80),
        path: `${parsed.pathname}${parsed.search}`,
        method,
        headers: requestHeaders,
        family: 4,
      },
      (res) => {
        const status = res.statusCode || 0;
        const location = res.headers.location;
        if (status >= 300 && status < 400 && location && maxRedirects > 0) {
          res.resume();
          const nextUrl = new URL(location, parsed).toString();
          requestText(nextUrl, {
            method: "GET",
            headers,
            timeoutMs,
            maxRedirects: maxRedirects - 1,
          }).then(resolve, reject);
          return;
        }

        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => chunks.push(chunk));
        res.on("end", () => {
          let buffer = Buffer.concat(chunks);
          const encoding = String(res.headers["content-encoding"] || "").toLowerCase().split(",")[0].trim();
          try {
            if (encoding === "gzip" || encoding === "x-gzip") buffer = gunzipSync(buffer);
            else if (encoding === "deflate") buffer = inflateSync(buffer);
            else if (encoding === "br") buffer = brotliDecompressSync(buffer);
          } catch {
            // fall back to the raw body
          }
          resolve({
            status,
            text: buffer.toString("utf8"),
            url: parsed.toString(),
          });
        });
        res.on("error", (error) => reject(error));
      }
    );

    req.setTimeout(timeoutMs, () => {
      req.destroy(new Error("انتهى الوقت المسموح للاتصال"));
    });
    req.on("error", (error) => {
      reject(new Error(error.message || "فشل الاتصال"));
    });

    if (body !== undefined) req.write(body);
    req.end();
  });
}
