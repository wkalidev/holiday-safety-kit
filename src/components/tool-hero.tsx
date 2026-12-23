import { Art, type ArtName } from "./art";
import { Snow } from "./snow";

/** The top of every tool page: colored light, a little snow, the headline and the tool's illustration. `calm` leaves out moving things. */
export function ToolHero({ art, accent, title, calm, children }: { art: ArtName; accent: string; title: string; calm?: boolean; children: React.ReactNode }) {
  return (
    <div className="relative isolate pt-26 lg:pt-32" style={{ "--accent": accent } as React.CSSProperties}>
      <div aria-hidden className="tool-light" />
      {!calm && <Snow className="-z-10 mask-[linear-gradient(#000_55%,transparent)]" />}
      <div className="shell grid items-center gap-x-10 gap-y-2 sm:grid-cols-[1fr_auto]">
        <div>
          <h1 className={calm ? "text-title" : "living text-title"}>{title}</h1>
          <div className="mt-5 max-w-[42rem] text-lg text-text/85">{children}</div>
        </div>
        <Art name={art} className="tool-art w-44 max-sm:order-first max-sm:-mb-1 max-sm:w-36 lg:w-80" />
      </div>
    </div>
  );
}
