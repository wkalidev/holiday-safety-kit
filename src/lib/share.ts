export type ShareResult = "shared" | "copied" | "cancelled" | "failed";

/** Shares a fixed invitation and a fixed link. It never receives anything from the card. */
export async function shareInvitation(message: string, url: string): Promise<ShareResult> {
  if (navigator.share) {
    try {
      await navigator.share({ title: "Holiday Safety Kit", text: message, url });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
    }
  }
  try {
    await navigator.clipboard.writeText(`${message} ${url}`);
    return "copied";
  } catch {
    return "failed";
  }
}
