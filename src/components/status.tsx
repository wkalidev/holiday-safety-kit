export type Status = "good" | "check" | "unknown";

const tone: Record<Status, string> = {
  good: "text-pine-text",
  check: "text-gold",
  unknown: "text-muted",
};
const halo: Record<Status, string> = {
  good: "bg-pine/25 ring-pine/60",
  check: "bg-gold/15 ring-gold/55",
  unknown: "bg-muted/10 ring-muted/35",
};

/** One sign: an icon, the words for its status, and a plain explanation. Never color alone. */
export function Signal({ status, label, title, text }: { status: Status; label: string; title: string; text: string }) {
  return (
    <>
      <span className={`grid size-11 place-items-center rounded-full ring-1 ${halo[status]} ${tone[status]}`}>
        <StatusIcon status={status} />
      </span>
      <div className="min-w-0">
        <p className={`text-[0.9375rem] font-semibold ${tone[status]}`}>{label}</p>
        <p className="font-semibold">{title}</p>
        <p className="mt-1 text-[0.9688rem] text-muted">{text}</p>
      </div>
    </>
  );
}

export const signalRow =
  "grid grid-cols-[2.75rem_1fr] gap-x-4 rounded-2xl bg-raised/70 p-4 shadow-[inset_0_1px_0_#8ccbff1f]";

function StatusIcon({ status }: { status: Status }) {
  const paths: Record<Status, React.ReactNode> = {
    good: <path d="m5 12.500 4.500 4.500L19 7.500" />,
    check: (
      <>
        <circle cx="10.500" cy="10.500" r="6" />
        <path d="m15 15 5 5" />
      </>
    ),
    unknown: <path d="M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1.200-1.500 2.300M12 18.500v.01" />,
  };
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {paths[status]}
    </svg>
  );
}
