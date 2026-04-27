"use client";
import { useInView } from "framer-motion";
import { useRef } from "react";

export function useScrollReveal(threshold = 0.15) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: threshold });
  return { ref, inView };
}
