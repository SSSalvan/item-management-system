import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@/types";
import { seedUsers } from "@/data/mockData";

interface AuthState {
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (email: string, _password: string) => boolean;
  logout: () => void;
  switchUser: (userId: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      currentUser: seedUsers[0],
      isAuthenticated: true,
      login: (email) => {
        const user = seedUsers.find((u) => u.email === email);
        if (user) {
          set({ currentUser: user, isAuthenticated: true });
          return true;
        }
        // Default to admin
        set({ currentUser: seedUsers[0], isAuthenticated: true });
        return true;
      },
      logout: () => set({ currentUser: null, isAuthenticated: false }),
      switchUser: (userId) => {
        const user = seedUsers.find((u) => u.id === userId);
        if (user) set({ currentUser: user });
      },
    }),
    { name: "stockflow-auth" }
  )
);
