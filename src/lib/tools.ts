import type { ArtName } from "@/components/art";
import type { Page } from "./metadata";

/** Every tool that works today, in the order shown on the home page. */
export const tools = [
  { id: "card", page: "/card", accent: "#ff6b81" },
  { id: "shop", page: "/shop", accent: "#8ccbff" },
  { id: "help", page: "/help", accent: "#ffb547" },
] as const satisfies readonly { id: ArtName; page: Page; accent: string }[];
