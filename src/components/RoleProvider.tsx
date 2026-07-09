"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { Role } from "@/lib/types";

const ACTORS: Record<Role, string> = {
  Admin: "Alex (Admin)",
  Editor: "Sam (Editor)",
  Viewer: "Jordan (Viewer)",
};

interface RoleContextValue {
  role: Role;
  actor: string;
  setRole: (role: Role) => void;
}

const RoleContext = createContext<RoleContextValue | null>(null);

function setCookie(name: string, value: string) {
  document.cookie = `${name}=${value}; path=/; max-age=31536000; SameSite=Lax`;
}

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<Role>("Admin");

  useEffect(() => {
    const stored = window.localStorage.getItem("flagdeck_role") as Role | null;
    if (stored) setRoleState(stored);
  }, []);

  function setRole(next: Role) {
    setRoleState(next);
    window.localStorage.setItem("flagdeck_role", next);
    setCookie("flagdeck_role", next);
    setCookie("flagdeck_actor", encodeURIComponent(ACTORS[next]));
  }

  useEffect(() => {
    setCookie("flagdeck_role", role);
    setCookie("flagdeck_actor", encodeURIComponent(ACTORS[role]));
  }, [role]);

  return (
    <RoleContext.Provider value={{ role, actor: ACTORS[role], setRole }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used within RoleProvider");
  return ctx;
}
