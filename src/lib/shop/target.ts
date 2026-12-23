import { isIP } from "node:net";
import { domainToUnicode } from "node:url";
import { parse } from "tldts";

export type Target = {
  url: URL;
  /** Host name as sent on the network. */
  host: string;
  /** The part somebody registered, for example "shop.co.uk". */
  domain: string;
  /** True when that part belongs to a hosting service, such as name.myshopify.com. */
  hosted: boolean;
  /** Host name as people read it. */
  display: string;
};

export class RefusedTarget extends Error {}

const INTERNAL =
  /(^|\.)(localhost|local|localdomain|internal|intranet|private|corp|home|lan|test|example|invalid|onion|alt|arpa)$/;

/** Turns what somebody pasted into an address we accept to contact, or throws. */
export function parseTarget(input: string): Target {
  const text = input.trim();
  if (!text || text.length > 2048 || /[\s\\\p{Cc}]/u.test(text)) throw new RefusedTarget();
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:(?!\d+(?:[/?#]|$))/i.test(text) ? text : `https://${text}`);
  } catch {
    throw new RefusedTarget();
  }
  return checkUrl(url);
}

/** The rules for every address: the first one, and each redirect. */
export function checkUrl(url: URL): Target {
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new RefusedTarget();
  if (url.username || url.password) throw new RefusedTarget();
  // The URL parser drops a default port, so only the other scheme's port can be left.
  if (url.port && url.port !== "80" && url.port !== "443") throw new RefusedTarget();

  const host = url.hostname.replace(/\.$/, "");
  // The URL parser has already turned forms such as 0x7f.1 or 2130706433 into plain IPv4.
  if (!host || host.length > 253 || isIP(host) || host.startsWith("[")) throw new RefusedTarget();
  if (!host.includes(".") || INTERNAL.test(host)) throw new RefusedTarget();

  const known = parse(host, { allowPrivateDomains: true });
  if (!known.domain || !(known.isIcann || known.isPrivate)) throw new RefusedTarget();
  return {
    url,
    host,
    domain: known.domain,
    hosted: Boolean(known.isPrivate),
    display: domainToUnicode(host) || host,
  };
}
