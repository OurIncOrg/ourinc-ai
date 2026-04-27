"use client";
import { useMotionValue, useTransform, useSpring } from "framer-motion";
import { useCallback } from "react";

export function useTilt(strength = 14) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useTransform(y, [-0.5, 0.5], [strength, -strength]);
  const rotateY = useTransform(x, [-0.5, 0.5], [-strength, strength]);
  const spring = { stiffness: 320, damping: 28 };
  const springX = useSpring(rotateX, spring);
  const springY = useSpring(rotateY, spring);

  const onMouseMove = useCallback((e) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width - 0.5);
    y.set((e.clientY - r.top) / r.height - 0.5);
  }, [x, y]);

  const onMouseLeave = useCallback(() => { x.set(0); y.set(0); }, [x, y]);

  return { rotateX: springX, rotateY: springY, onMouseMove, onMouseLeave };
}
