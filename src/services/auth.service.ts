import { api } from "@/services/api";
import type { AdminPublic } from "@/types";

export const authService = {
  async login(payload: {
    email: string;
    password: string;
    remember?: boolean;
  }): Promise<AdminPublic> {
    const { data } = await api.post<AdminPublic>("/auth/login", payload);
    return data;
  },
  async register(payload: {
    email: string;
    password: string;
    name?: string;
  }): Promise<AdminPublic> {
    const { data } = await api.post<AdminPublic>("/auth/register", payload);
    return data;
  },
  async logout(): Promise<void> {
    await api.post("/auth/logout");
  },
  async me(): Promise<AdminPublic | null> {
    try {
      const { data } = await api.get<AdminPublic>("/auth/me");
      return data;
    } catch {
      return null;
    }
  },
};
