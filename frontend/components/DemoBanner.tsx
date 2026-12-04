"use client";

import { useEffect, useState } from "react";

import { isDemo, onDemo } from "@/lib/demo";

/** Shown when the live API is unreachable and the UI is serving recorded runs. */
export function DemoBanner() {
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    setDemo(isDemo());
    return onDemo(() => setDemo(true));
  }, []);
  if (!demo) return null;
  return (
    <div role="status" className="relative z-20 border-b border-candle/40 bg-[#241d12]/90 px-4 py-2 text-center text-sm text-candle">
      <strong className="font-semibold">Recorded demo.</strong> The live API is offline, so you're browsing real recorded
      runs of the three demo repos.{" "}
      <a className="underline underline-offset-4 hover:text-bone" href="https://github.com/Yashika2211/kiroween#run-it-locally-about-5-minutes">
        Run it yourself in about 5 minutes →
      </a>
    </div>
  );
}
