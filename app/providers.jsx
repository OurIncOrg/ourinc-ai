"use client";
import { AppProvider } from "../src/lib/AppContext.jsx";

export function Providers({ children }) {
  return <AppProvider>{children}</AppProvider>;
}
