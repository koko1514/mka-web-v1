import type { AdminNotification } from "@/types/type";

// Disimpan di globalThis karena tiap route bisa memuat salinan modul sendiri.
const store = globalThis as typeof globalThis & {
  mkaNotifications?: AdminNotification[];
};

export const addNotification = (notification: AdminNotification) => {
  store.mkaNotifications = [
    ...(store.mkaNotifications ?? []),
    notification,
  ].slice(-50);
};

export const takeNotifications = () => {
  const current = store.mkaNotifications ?? [];
  store.mkaNotifications = [];
  return current;
};
