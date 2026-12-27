"use client";
import { motion } from "motion/react";
import { useEffect, useState } from "react";

let visited = false;

/** Oldalváltás: a sötét függöny felcsúszik, élén a megkülönböztető fénycsíkkal. */
export default function Template({ children }: { children: React.ReactNode }) {
  const [animate] = useState(() => visited);
  useEffect(() => { visited = true; }, []);
  return (
    <>
      {animate && (
        <motion.div aria-hidden initial={{ y: "0%" }} animate={{ y: "-101%" }} transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
          className="pointer-events-none fixed inset-0 z-[85] bg-graphite motion-reduce:hidden">
          <div className="lightbar absolute inset-x-0 bottom-0 !h-0.5" />
        </motion.div>
      )}
      <motion.div initial={animate ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.25 }}>{children}</motion.div>
    </>
  );
}
