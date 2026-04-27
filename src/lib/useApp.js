"use client";
import { useContext } from "react";
import { AppCtx } from "./AppContext.jsx";

export function useApp() {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
