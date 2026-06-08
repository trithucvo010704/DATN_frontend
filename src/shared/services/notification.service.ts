import { api } from "../api";
import { triggerGlobalToast } from "../toast";

let intervalId: number | null = null;
let previousUnreadCount = 0;

export class NotificationService {
  static connectStream() {
    if (typeof window === "undefined" || intervalId) return;
    this.pollOnce();
    intervalId = window.setInterval(() => this.pollOnce(), 60_000);
  }

  static disconnectStream() {
    if (intervalId) {
      window.clearInterval(intervalId);
      intervalId = null;
    }
  }

  private static async pollOnce() {
    try {
      const unreadCount = await api("/base/notifications/unread-count");
      const count = Number(unreadCount?.count ?? unreadCount ?? 0);
      if (count > previousUnreadCount) {
        triggerGlobalToast("info", "Ban co thong bao moi");
        document.dispatchEvent(new CustomEvent("notification-received"));
      }
      previousUnreadCount = count;
    } catch {
      // Keep polling silent on transient network errors.
    }
  }
}
