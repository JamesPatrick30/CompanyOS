"use client";

import { useEffect, useState } from "react";

/**
 * Flips to true one frame after mount so width / dash-offset transitions
 * can play once when a component first appears.
 */
export function useEntered(): boolean {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return entered;
}
