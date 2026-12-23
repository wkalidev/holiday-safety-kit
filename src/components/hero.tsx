import Link from "next/link";
import type { Dictionary } from "@/content";
import { seasons } from "@/lib/season";
import { GlobeStage } from "./globe/globe-stage";
import { Snow } from "./snow";

export function Hero({ t, cardHref }: { t: Dictionary["hero"]; cardHref: string }) {
  return (
    <section className="relative isolate overflow-clip pt-28 lg:min-h-[min(100svh,60rem)] lg:pt-18">
      <div className="hero-light -z-10" aria-hidden />
      <Snow className="-z-10" />
      <div className="shell grid items-center lg:min-h-[calc(min(100svh,60rem)-4.5rem)] lg:grid-cols-12">
        <div className="relative z-10 lg:col-span-9 lg:col-start-1 lg:row-start-1">
          <h1 className="living text-hero whitespace-pre-line">
            {seasons.map((season) => (
              <span key={season} data-in={season} className="block">
                {t.titles[season]}
              </span>
            ))}
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg text-text/85 lg:mt-8 lg:max-w-[29rem] lg:text-xl lg:leading-relaxed">
            {t.text}
          </p>
          <Link href={cardHref} className="btn btn-gold mt-8 text-lg max-sm:w-full lg:mt-10">
            {t.cta}
          </Link>
        </div>
        <div className="relative mx-auto -mt-6 w-[min(118%,34rem)] max-lg:-mx-[9%] justify-self-center lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:mt-0 lg:-mr-28 lg:-ml-4 lg:w-[min(calc(100%+8rem),94svh)] 2xl:translate-x-20">
          <GlobeStage alt={t.globeAlt} />
        </div>
      </div>
    </section>
  );
}
