/**
 * Runs in the browser. Keeps only the site name of a pasted link, for example "shop.com".
 * The path, query, fragment, username, password and port are dropped here, so they never leave the page.
 * Gives null when there is no site name to send. The server then does the real checks on the name.
 */
export function hostnameOf(input: string): string | null {
  const text = input.trim();
  if (!text || text.length > 2048 || /[\s\\\p{Cc}]/u.test(text)) return null;
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:(?!\d+(?:[/?#]|$))/i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.replace(/\.$/, "");
  // A single word, a number or an IP address is not a shop's name, so it stays here too.
  return /^[^.]+(\.[^.]+)*\.[^.]*[a-z][^.]*$/.test(host) && !host.startsWith("[") ? host : null;
}
