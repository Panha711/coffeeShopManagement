import { create } from "zustand";
import type { AdminPublic } from "@/types";

interface AuthState {
  admin: AdminPublic | null;
  hydrated: boolean;
  setAdmin: (admin: AdminPublic | null) => void;
  setHydrated: (v: boolean) => void;
  logoutLocal: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  admin: null,
  hydrated: false,
  setAdmin: (admin) => set({ admin }),
  setHydrated: (hydrated) => set({ hydrated }),
  logoutLocal: () => set({ admin: null, hydrated: true }),
}));
