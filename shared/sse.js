import { API_BASE } from "./config.js";
import { showToast } from "./ui.js";
import { getToken } from "./auth.js";

let eventSource = null;

export function connectSSE() {
    if (eventSource) return;
    const token = getToken();
    if (!token) return;

    const url = `${API_BASE}/base/notifications/stream?token=${token}`;
    eventSource = new EventSource(url);

    eventSource.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);
            console.log("SSE Notification:", data);

            showToast("info", `🔔 ${data.title || "Thông báo mới"}: ${data.message || ""}`);

            const navBell = document.getElementById("nav-bell");
            if (navBell) {
                navBell.classList.remove("hidden");
            }

            document.dispatchEvent(new CustomEvent('notification-received', { detail: data }));
        } catch (err) {
            console.error("Lỗi biên dịch dữ liệu SSE", err);
        }
    };

    eventSource.onerror = (err) => {
        console.error("Mất kết nối SSE. Sẽ tự động kết nối lại...", err);
        // EventSource tự đống reconnect theo cơ chế của trình duyệt
    };
}

export function disconnectSSE() {
    if (eventSource) {
        eventSource.close();
        eventSource = null;
    }
}
