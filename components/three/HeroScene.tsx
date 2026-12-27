"use client";
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Skyline } from "../site/Art";

const City = dynamic(() => import("./CityScene"), { ssr: false });

class Safe extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <Skyline className="absolute inset-x-0 bottom-0 w-full opacity-70" /> : this.props.children; }
}

export default function HeroScene({ progress }: { progress: RefObject<number> }) {
  const ref = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<null | { lite: boolean; still: boolean; webgl: boolean }>(null);
  const [active, setActive] = useState(true);
  useEffect(() => {
    const c = document.createElement("canvas");
    setMode({
      lite: innerWidth < 900 || (navigator.hardwareConcurrency ?? 8) <= 4,
      still: matchMedia("(prefers-reduced-motion: reduce)").matches,
      webgl: !!c.getContext("webgl2"),
    });
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="absolute inset-0" aria-hidden>
      {mode && (mode.webgl
        ? <Safe><City lite={mode.lite} still={mode.still} active={active} progress={progress} /></Safe>
        : <Skyline className="absolute inset-x-0 bottom-0 w-full opacity-70" />)}
    </div>
  );
}
