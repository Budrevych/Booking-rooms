import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AuthUser } from "../lib/types";

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  setUser: (user: AuthUser) => void;
  setLoading: (loading: boolean) => void;
  clearUser: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      loading: true,
      setUser: (user) => set({ user, loading: false }),
      setLoading: (loading) => set({ loading }),
      clearUser: () => set({ user: null, loading: false }),
    }),
    {
      name: "meeting_room_auth",
    }
  )
);
