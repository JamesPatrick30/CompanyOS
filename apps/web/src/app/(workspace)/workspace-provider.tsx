
"use client";

import {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from "react";

// Replace this with your actual User type.
import type { GetUserInfo } from "@repo/types";

interface WorkspaceContextType {
  user: GetUserInfo;
}

const WorkspaceContext = createContext<WorkspaceContextType | null>(null);

export function WorkspaceProvider({
  children,
  initialUser,
}: {
  children: ReactNode;
  initialUser: GetUserInfo;
}) {
  const value = useMemo(
    () => ({
      user: initialUser,
    }),
    [initialUser],
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);

  if (!context) {
    throw new Error(
      "useWorkspace must be used inside WorkspaceProvider",
    );
  }

  return context;
}
