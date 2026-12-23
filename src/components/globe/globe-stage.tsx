"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useEffect, useRef, useState } from "react";
import { Fireworks } from "../fireworks";
import { Snow } from "../snow";
import poster from "../../../public/globe/globe.webp";

const GlobeCanvas = dynamic(() => import("./globe-canvas"), { ssr: false });

/** If WebGL fails for any reason, the still image stays. */
class KeepPoster extends Component<{ children: React.ReactNode; onFail: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function canRender3D() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  // On phones the 3D code costs seconds of work and battery. The still globe with light snow is enough there.
  if (window.matchMedia("(max-width: 1023px)").matches) return false;
  const connection = (navigator as { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) return false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    // Without a real GPU the processor draws every frame: the still image is the better choice.
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
  } catch {
    return false;
  }
}

export function GlobeStage({ alt }: { alt: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);
  const [live, setLive] = useState(false);
  const [active, setActive] = useState(true);

  // Load the 3D code only once the page is idle and the globe is near the screen.
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    let idle = 0;
    let onScreen = false;
    const sync = () => setActive(onScreen && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? false;
      sync();
      if (!onScreen || idle) return;
      const start = () => {
        if (canRender3D()) setLoad(true);
      };
      idle = "requestIdleCallback" in window
        ? window.requestIdleCallback(start, { timeout: 2500 })
        : (globalThis.setTimeout(start, 600) as unknown as number);
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      if ("cancelIdleCallback" in window) window.cancelIdleCallback(idle);
      else clearTimeout(idle);
    };
  }, []);

  return (
    <div ref={box} data-globe={live ? "live" : "still"} className="relative aspect-square w-full">
      {/* The globe is see-through, so the fireworks burst behind the house. */}
      <div aria-hidden className="absolute top-[18.500%] left-[23.200%] size-[53.600%] overflow-hidden rounded-full">
        <Fireworks layer="sky" />
      </div>
      <Image
        src={poster}
        alt={alt}
        priority
        sizes="(max-width: 1023px) 34rem, 52vw"
        quality={80}
        className={`relative size-full transition-opacity duration-700 ${live ? "opacity-0" : ""}`}
      />
      {!live && (
        <div aria-hidden className="absolute top-[17%] left-[24%] size-[52%] overflow-hidden rounded-full lg:hidden">
          <Snow />
        </div>
      )}
      {load && (
        <KeepPoster
          onFail={() => {
            setLoad(false);
            setLive(false);
          }}
        >
          <div
            aria-hidden
            className={`absolute inset-0 transition-opacity duration-700 ${live ? "" : "opacity-0"}`}
          >
            <GlobeCanvas
              active={active}
              onReady={() => setLive(true)}
              onTooSlow={() => {
                setLive(false);
                setLoad(false);
              }}
            />
          </div>
        </KeepPoster>
      )}
      <div aria-hidden className="absolute top-[18.500%] left-[23.200%] size-[53.600%] overflow-hidden rounded-full">
        <Fireworks layer="glass" />
      </div>
    </div>
  );
}
