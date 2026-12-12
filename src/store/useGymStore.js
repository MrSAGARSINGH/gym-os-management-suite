"use client";

import { useEffect } from "react";
import { create } from "zustand";
import {
  persist,
  createJSONStorage,
} from "zustand/middleware";

import { generateDemoData } from "@/data/demoData";

const browserStorage = {
  getItem(name) {
    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },

  setItem(name, value) {
    try {
      window.localStorage.setItem(name, value);
    } catch (error) {
      console.warn("Unable to save demo data:", error);
    }
  },

  removeItem(name) {
    try {
      window.localStorage.removeItem(name);
    } catch (error) {
      console.warn("Unable to remove demo data:", error);
    }
  },
};

export const useGymStore = create(
  persist(
    (set, get) => ({
      data: null,

      initializeDemo: () => {
        if (get().data !== null) return;

        set({
          data: generateDemoData(),
        });
      },

      resetDemo: () => {
        set({
          data: generateDemoData(),
        });
      },
    }),

    {
      name: "gym-os-demo-v1",

      storage: createJSONStorage(() => browserStorage),

      version: 1,

      skipHydration: true,

      partialize: (state) => ({
        data: state.data,
      }),

      merge: (persisted, current) => {
        const data = persisted?.data;

        const valid =
          data &&
          Array.isArray(data.members) &&
          Array.isArray(data.memberships) &&
          Array.isArray(data.payments) &&
          Array.isArray(data.expenses) &&
          Array.isArray(data.plans) &&
          Array.isArray(data.trainers) &&
          Array.isArray(data.salaries) &&
          Array.isArray(data.notifications);

        return {
          ...current,
          data: valid ? data : null,
        };
      },
    }
  )
);

let bootstrapPromise = null;

export function useGymData() {
  const data = useGymStore((state) => state.data);

  useEffect(() => {
    if (!bootstrapPromise) {
      bootstrapPromise = Promise.resolve()
        .then(() => useGymStore.persist.rehydrate())
        .catch((error) => {
          console.warn("Demo hydration failed:", error);
        })
        .then(() => {
          useGymStore.getState().initializeDemo();
        });
    }
  }, []);

  return data;
}