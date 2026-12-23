import { bowPath, markPath } from "./logo-paths";

/** One small illustration per tool, drawn with the same shapes and light. */
export type ArtName = "card" | "shop" | "help" | "fridge" | "message" | "quiz";

export function Art({ name, className }: { name: ArtName; className?: string }) {
  return (
    <svg viewBox="0 0 240 190" className={className} aria-hidden>
      {drawings[name]}
    </svg>
  );
}

const sparkle = (x: number, y: number, r: number, fill: string) => (
  <path d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`} fill={fill} />
);

const drawings: Record<ArtName, React.ReactNode> = {
  card: (
    <>
      <ellipse cx="122" cy="172" rx="92" ry="9" fill="#000" opacity=".35" />
      <g transform="rotate(-9 120 95)">
        <rect x="46" y="34" width="150" height="102" rx="14" fill="#64122a" />
      </g>
      <g transform="rotate(5 120 95)">
        <rect x="38" y="46" width="164" height="110" rx="15" fill="#c42a47" stroke="#ffb547" strokeWidth="3" />
        <path d="M41 60c0-7 5-11 12-11h90L41 128Z" fill="#ff8a7a" opacity=".22" />
        <g transform="translate(52 58) scale(.62)" fill="#ffb547" fillRule="evenodd">
          <path d={markPath} />
          <path d={bowPath} />
        </g>
        <rect x="150" y="62" width="38" height="14" rx="7" fill="#ffb547" />
        <rect x="56" y="112" width="92" height="13" rx="6.500" fill="#fff3dc" />
        <rect x="56" y="131" width="62" height="13" rx="6.500" fill="#fff3dc" />
        <circle cx="172" cy="129" r="16" fill="#ffb547" />
        <path d="m165 129 5 5 9-10" fill="none" stroke="#1a1005" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {sparkle(24, 52, 11, "#ffb547")}
      {sparkle(218, 34, 8, "#ff9ad5")}
      {sparkle(212, 164, 6, "#fff3dc")}
    </>
  ),
  shop: (
    <>
      <ellipse cx="112" cy="172" rx="98" ry="9" fill="#000" opacity=".35" />
      <rect x="32" y="74" width="150" height="96" rx="6" fill="#2b3d52" />
      <rect x="44" y="96" width="78" height="54" rx="5" fill="#ffce85" />
      <path d="M83 96v54M44 124h78" stroke="#2b3d52" strokeWidth="4" />
      <rect x="52" y="131" width="22" height="19" rx="2" fill="#d9334f" />
      <path d="M63 131v19M52 138h22" stroke="#ffe3b4" strokeWidth="3" />
      <circle cx="102" cy="140" r="10" fill="#5fe0b0" />
      <rect x="134" y="98" width="36" height="72" rx="5" fill="#16212d" />
      <circle cx="162" cy="136" r="3" fill="#ffb547" />
      <path d="M26 50h162l10 32H16Z" fill="#8ccbff" />
      <path d="M53 50h27l-3 32H45ZM107 50h27l5 32h-32ZM161 50h27l10 32h-29Z" fill="#f4efe6" />
      <path d="M16 82h30.300a15 11 0 0 1-30.300 0ZM76.700 82H107a15 11 0 0 1-30.300 0ZM139 82h30a15 11 0 0 1-30 0Z" fill="#8ccbff" />
      <path d="M45 82h32a16 11 0 0 1-32 0ZM107 82h32a16 11 0 0 1-32 0ZM169 82h29a15 11 0 0 1-29 0Z" fill="#f4efe6" />
      <path d="M24 53c-4-14 14-20 24-14 8-13 32-12 40-2 12-10 30-8 38 2 10-9 28-8 34 1 14-6 32 2 30 13-8 7-20 0-28 3-10 5-20-3-32 0-10 4-22-3-34 0-12 4-24-3-36 1-12 2-28 4-36-4Z" fill="#fff" />
      <path d="m198 146 22 23" stroke="#8a5a1c" strokeWidth="13" strokeLinecap="round" />
      <circle cx="178" cy="124" r="31" fill="#8ccbff" fillOpacity=".22" stroke="#ffb547" strokeWidth="8" />
      <path d="M160 117c3-8 9-12 16-13" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      {sparkle(222, 60, 9, "#8ccbff")}
      {sparkle(10, 118, 7, "#ffb547")}
    </>
  ),
  help: (
    <>
      <ellipse cx="120" cy="174" rx="88" ry="9" fill="#000" opacity=".35" />
      <path d="M96 22a24 24 0 0 1 48 0" fill="none" stroke="#8a5a1c" strokeWidth="8" strokeLinecap="round" />
      <path d="M78 40h84l-10-20H88Z" fill="#d9334f" />
      <rect x="70" y="38" width="100" height="14" rx="5" fill="#a11f3a" />
      <path d="M82 52h76l10 94H72Z" fill="#ffce85" />
      <path d="M82 52h76l10 94H72Z" fill="#ffb547" opacity=".35" />
      <path d="M120 66c22 26 26 40 26 52a26 26 0 0 1-52 0c0-12 4-26 26-52Z" fill="#ff8a5c" />
      <path d="M120 92c11 14 14 22 14 29a14 14 0 0 1-28 0c0-7 3-15 14-29Z" fill="#fff3dc" />
      <path d="m82 52-10 94M158 52l10 94M120 52v12" stroke="#d9334f" strokeWidth="7" strokeLinecap="round" />
      <path d="M62 146h116l8 22H54Z" fill="#d9334f" />
      <path d="M62 146h116l3 8H59Z" fill="#ff6b81" />
      <circle cx="182" cy="128" r="25" fill="#16212d" stroke="#ffb547" strokeWidth="5" />
      <path d="m171 128 8 8 14-16" fill="none" stroke="#5fe0b0" strokeWidth="6.500" strokeLinecap="round" strokeLinejoin="round" />
      {sparkle(34, 62, 10, "#ffb547")}
      {sparkle(206, 60, 7, "#fff3dc")}
    </>
  ),
  fridge: (
    <>
      <ellipse cx="120" cy="176" rx="82" ry="8" fill="#000" opacity=".35" />
      <rect x="58" y="12" width="124" height="160" rx="16" fill="#5fe0b0" />
      <path d="M58 28a16 16 0 0 1 16-16h20v160H74a16 16 0 0 1-16-16Z" fill="#fff" opacity=".22" />
      <path d="M58 56h124" stroke="#1d6b51" strokeWidth="4" />
      <path d="M168 26v18M168 70v34" stroke="#1d6b51" strokeWidth="7" strokeLinecap="round" />
      <g transform="rotate(-4 112 112)">
        <rect x="80" y="70" width="70" height="86" rx="3" fill="#fffdf8" />
        <g fill="none" stroke="#1a1005" strokeWidth="3">
          <circle cx="92" cy="88" r="5" />
          <circle cx="92" cy="105" r="5" />
          <circle cx="92" cy="122" r="5" />
          <circle cx="92" cy="139" r="5" />
        </g>
        <path d="M104 88h34M104 105h28M104 122h34M104 139h24" stroke="#1a1005" strokeWidth="5" strokeLinecap="round" />
        <circle cx="115" cy="70" r="8" fill="#d9334f" />
      </g>
      <path d="M74 172v6M166 172v6" stroke="#1d6b51" strokeWidth="9" strokeLinecap="round" />
      {sparkle(32, 48, 10, "#ffb547")}
      {sparkle(210, 104, 8, "#5fe0b0")}
    </>
  ),
  message: (
    <>
      <ellipse cx="112" cy="176" rx="80" ry="8" fill="#000" opacity=".35" />
      <g transform="rotate(-6 96 96)">
        <rect x="52" y="14" width="88" height="156" rx="17" fill="#2b3d52" />
        <rect x="60" y="24" width="72" height="136" rx="9" fill="#16212d" />
        <rect x="84" y="28" width="24" height="5" rx="2.500" fill="#2b3d52" />
        <rect x="67" y="46" width="44" height="17" rx="8" fill="#c4a0ff" />
        <rect x="81" y="70" width="44" height="17" rx="8" fill="#f4efe6" />
        <rect x="67" y="94" width="34" height="17" rx="8" fill="#c4a0ff" />
        <circle cx="96" cy="142" r="8" fill="#ff6b81" />
      </g>
      <path d="M132 40h70a16 16 0 0 1 16 16v44a16 16 0 0 1-16 16h-40l-22 20 4-20h-12a16 16 0 0 1-16-16V56a16 16 0 0 1 16-16Z" fill="#c4a0ff" />
      <path d="M132 40h70a16 16 0 0 1 16 16v6c-40-10-78-6-102 14V56a16 16 0 0 1 16-16Z" fill="#fff" opacity=".25" />
      <path d="M155 68c1-15 26-15 26 1 0 11-13 11-13 21" fill="none" stroke="#1a1005" strokeWidth="8" strokeLinecap="round" />
      <circle cx="168" cy="103" r="5" fill="#1a1005" />
      {sparkle(28, 58, 10, "#ffb547")}
      {sparkle(216, 148, 8, "#ff9ad5")}
    </>
  ),
  quiz: (
    <>
      <ellipse cx="120" cy="176" rx="92" ry="8" fill="#000" opacity=".35" />
      <g transform="rotate(-11 80 104)">
        <rect x="32" y="38" width="92" height="126" rx="14" fill="#5fe0b0" />
        <rect x="41" y="47" width="74" height="108" rx="8" fill="#fff" opacity=".3" />
        <path d="m57 102 15 15 27-31" fill="none" stroke="#14352a" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="rotate(9 158 100)">
        <rect x="112" y="32" width="92" height="126" rx="14" fill="#ff9ad5" />
        <rect x="121" y="41" width="74" height="108" rx="8" fill="#fff" opacity=".3" />
        <path d="M142 80c1-19 33-19 33 0 0 13-16 13-16 26" fill="none" stroke="#4a1535" strokeWidth="10" strokeLinecap="round" />
        <circle cx="159" cy="123" r="6.500" fill="#4a1535" />
      </g>
      <path d="m20 30 9 5M34 12l4 10M214 168l10 5" stroke="#ffb547" strokeWidth="5" strokeLinecap="round" />
      <circle cx="104" cy="16" r="5" fill="#8ccbff" />
      <rect x="216" y="70" width="10" height="10" rx="2" fill="#c4a0ff" transform="rotate(24 221 75)" />
      {sparkle(222, 28, 10, "#ffb547")}
      {sparkle(14, 84, 7, "#ff6b81")}
    </>
  ),
};
