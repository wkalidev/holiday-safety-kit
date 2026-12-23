import { bowPath, markPath, wordmarkPath } from "./logo-paths";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="currentColor" fillRule="evenodd" aria-hidden>
      <path d={markPath} />
      <path d={bowPath} />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 373 40" className={className} fill="currentColor" aria-hidden>
      <path transform="translate(0 30.500)" d={wordmarkPath} />
    </svg>
  );
}
