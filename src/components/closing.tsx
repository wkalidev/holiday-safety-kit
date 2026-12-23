import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/content";
import photo from "../../public/photo/lantern-window.jpg";

export function Closing({ t, cardHref }: { t: Dictionary["closing"]; cardHref: string }) {
  return (
    <section className="relative isolate flex min-h-[38rem] items-end overflow-clip lg:min-h-[42rem] lg:items-center">
      <Image
        src={photo}
        alt=""
        sizes="100vw"
        quality={80}
        className="absolute inset-x-0 top-0 -z-20 h-[72%] w-full object-cover object-[56%_50%] lg:h-full lg:object-[50%_72%]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(#0a1017,transparent_14%,transparent_52%,#0a1017_71%)] lg:bg-[linear-gradient(#0a1017,transparent_22%,transparent_78%,#0a1017),linear-gradient(90deg,#0a1017e6,transparent_58%)]"
      />
      <div className="shell pb-16 lg:pb-0">
        <h2 className="living max-w-[10ch] text-title lg:text-hero">{t.title}</h2>
        <Link href={cardHref} className="btn btn-gold mt-9 text-lg max-sm:w-full">
          {t.cta}
        </Link>
      </div>
    </section>
  );
}
