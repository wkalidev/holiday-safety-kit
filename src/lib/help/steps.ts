export const situations = ["paid", "card", "password", "code", "remote", "documents", "clicked"] as const;
export type Situation = (typeof situations)[number];

/** Every step, most urgent first. Several situations share one list in this order. */
export const stepOrder = [
  "disconnect",
  "bank",
  "close",
  "stop",
  "otherPayment",
  "email",
  "password",
  "signOut",
  "codeOwner",
  "uninstall",
  "document",
  "watchName",
  "download",
  "update",
  "statements",
  "evidence",
  "report",
  "recovery",
] as const;
export type Step = (typeof stepOrder)[number];

const plans: Record<Situation, Step[]> = {
  paid: ["bank", "stop", "otherPayment", "evidence", "report", "recovery"],
  card: ["bank", "stop", "statements", "evidence", "report", "recovery"],
  password: ["email", "password", "signOut", "evidence", "report", "recovery"],
  code: ["bank", "stop", "codeOwner", "signOut", "evidence", "report", "recovery"],
  remote: ["disconnect", "bank", "stop", "email", "password", "uninstall", "statements", "evidence", "report", "recovery"],
  documents: ["stop", "document", "watchName", "evidence", "report", "recovery"],
  clicked: ["close", "download", "update", "evidence", "report"],
};

export function planFor(chosen: readonly Situation[]): Step[] {
  const wanted = new Set(chosen.flatMap((situation) => plans[situation]));
  return stepOrder.filter((step) => wanted.has(step));
}

/** "I clicked but typed nothing" can't be true together with the others. */
export function toggle(chosen: readonly Situation[], situation: Situation): Situation[] {
  if (chosen.includes(situation)) return chosen.filter((s) => s !== situation);
  return situation === "clicked" ? ["clicked"] : [...chosen.filter((s) => s !== "clicked"), situation];
}
