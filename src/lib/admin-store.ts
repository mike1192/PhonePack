import { useEffect, useSyncExternalStore } from "react";

import { defaultPhonePackData, defaultSettings, type PhonePackData } from "@/lib/phonepack-data";
import {
  getPhonePackDataServer,
  resetPhonePackDataServer,
  savePhonePackDataServer,
  verifyAdminPasswordServer,
} from "@/lib/phonepack.server";

export { defaultSettings };
export type { PhonePackData } from "@/lib/phonepack-data";

interface StoreState {
  data: PhonePackData;
  loading: boolean;
  error: string | null;
}

let storeState: StoreState = {
  data: defaultPhonePackData,
  loading: true,
  error: null,
};
let loadPromise: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function updateStore(nextState: StoreState) {
  storeState = nextState;
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

async function loadPhonePackData() {
  if (loadPromise) return loadPromise;
  loadPromise = (async () => {
    try {
      const data = await getPhonePackDataServer();
      updateStore({ data, loading: false, error: null });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Impossible de charger les données serveur.";
      console.error("Impossible de charger les données PhonePack.", error);
      updateStore({ data: defaultPhonePackData, loading: false, error: message });
    }
  })();
  return loadPromise;
}

export function usePhonePackData() {
  const data = useSyncExternalStore(
    subscribe,
    () => storeState.data,
    () => defaultPhonePackData,
  );

  useEffect(() => {
    void loadPhonePackData();
  }, []);

  return data;
}

export function usePhonePackDataStatus() {
  const loading = useSyncExternalStore(
    subscribe,
    () => storeState.loading,
    () => true,
  );
  const error = useSyncExternalStore(
    subscribe,
    () => storeState.error,
    () => null,
  );
  return { loading, error };
}

export async function verifyAdminPassword(password: string) {
  return verifyAdminPasswordServer({ data: { password } });
}

export async function savePhonePackData(data: PhonePackData, password: string) {
  const savedData = await savePhonePackDataServer({ data: { data, password } });
  updateStore({ data: savedData, loading: false, error: null });
  return savedData;
}

export async function resetPhonePackData(password: string) {
  const resetData = await resetPhonePackDataServer({ data: { password } });
  updateStore({ data: resetData, loading: false, error: null });
  return resetData;
}
