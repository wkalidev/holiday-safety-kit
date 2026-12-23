import { checkShop, type CheckResult } from "@/lib/shop/check";

export const maxDuration = 25;
const MAX_BODY = 4_096;

const answer = (result: CheckResult, status = 200) =>
  Response.json(result, { status, headers: { "Cache-Control": "no-store" } });

async function readBody(request: Request): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return Buffer.concat(chunks).toString("utf8");
    size += value.length;
    if (size > MAX_BODY) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
}

/** The link travels in the body, never in the address. It is not logged, stored or repeated in an error. */
export async function POST(request: Request) {
  // Only our own page may use this, so other sites can't turn it into a free relay in a visitor's browser.
  const origin = request.headers.get("sec-fetch-site");
  if (origin && origin !== "same-origin") return answer({ ok: false, error: "failed" }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json"))
    return answer({ ok: false, error: "invalid" }, 415);

  let link: unknown;
  try {
    link = (JSON.parse((await readBody(request)) ?? "null") as { link?: unknown } | null)?.link;
  } catch {
    return answer({ ok: false, error: "invalid" }, 400);
  }
  if (typeof link !== "string") return answer({ ok: false, error: "invalid" }, 400);
  try {
    const result = await checkShop(link);
    return answer(result, result.ok ? 200 : 422);
  } catch {
    return answer({ ok: false, error: "failed" }, 500);
  }
}
