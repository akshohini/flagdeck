"use client";

import { createContext, useContext, useEffect, useState } from "react";

interface EnvironmentContextValue {
  environmentKey: string;
  setEnvironmentKey: (key: string) => void;
}

const EnvironmentContext = createContext<EnvironmentContextValue | null>(null);

export function EnvironmentProvider({ children }: { children: React.ReactNode }) {
  const [environmentKey, setEnvironmentKeyState] = useState("production");

  useEffect(() => {
    const stored = window.localStorage.getItem("flagdeck_environment");
    if (stored) setEnvironmentKeyState(stored);
  }, []);

  function setEnvironmentKey(key: string) {
    setEnvironmentKeyState(key);
    window.localStorage.setItem("flagdeck_environment", key);
  }

  return (
    <EnvironmentContext.Provider value={{ environmentKey, setEnvironmentKey }}>
      {children}
    </EnvironmentContext.Provider>
  );
}

export function useEnvironment() {
  const ctx = useContext(EnvironmentContext);
  if (!ctx) throw new Error("useEnvironment must be used within EnvironmentProvider");
  return ctx;
}
