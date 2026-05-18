import { ROUTES, APPLICATION_STATUS, JOB_STATUS } from "./config.js";
import { getAuthUser } from "./auth.js";
import { connectSSE } from "./sse.js";

const toastRootId = "app-toast-root";

function ensureToastRoot() {
  let root = document.getElementById(toastRootId);
  if (!root) {
    root = document.createElement("div");
    root.id = toastRootId;
    root.className = "fixed bottom-5 right-5 z-[9999] flex flex-col gap-3 pointer-events-none";
    document.body.appendChild(root);
  }
  return root;
}

export function showToast(type, message) {
  const colorMap = {
    success: "bg-primary-container text-on-primary-container",
    error: "bg-error-container text-on-error-container",
    warning: "bg-tertiary-container text-on-tertiary-container",
    info: "bg-surface-variant text-on-surface-variant"
  };

  const iconMap = {
    success: `<span class="material-symbols-outlined text-lg">check_circle</span>`,
    error: `<span class="material-symbols-outlined text-lg">error</span>`,
    warning: `<span class="material-symbols-outlined text-lg">warning</span>`,
    info: `<span class="material-symbols-outlined text-lg">info</span>`
  };

  const root = ensureToastRoot();
  const item = document.createElement("div");
  item.className = `${colorMap[type] || colorMap.info} px-5 py-4 rounded-xl shadow-lg border border-outline-variant/30 text-sm max-w-sm flex items-center gap-3 pointer-events-auto transform transition-all duration-300 translate-y-4 opacity-0`;

  item.innerHTML = `
    <div class="shrink-0 flex items-center">${iconMap[type] || iconMap.info}</div>
    <div class="font-bold leading-relaxed font-label">${message}</div>
  `;
  root.appendChild(item);

  // Animate in
  requestAnimationFrame(() => {
    item.classList.remove("translate-y-4", "opacity-0");
  });

  setTimeout(() => {
    item.classList.add("translate-y-4", "opacity-0");
    setTimeout(() => item.remove(), 300);
  }, 3500);
}

export function showSpinner(target, active = true) {
  if (!target) return;
  target.disabled = active;
  if (active) {
    target.dataset.prevHtml = target.innerHTML;
    target.innerHTML = `<span class="material-symbols-outlined animate-spin mr-2">progress_activity</span> Đang tải...`;
  } else if (target.dataset.prevHtml !== undefined) {
    target.innerHTML = target.dataset.prevHtml;
    delete target.dataset.prevHtml;
  }
}

export function statusBadge(status) {
  const map = {
    [APPLICATION_STATUS.NEW]: "bg-surface-container-high text-on-surface-variant",
    [APPLICATION_STATUS.IN_PROCESS]: "bg-tertiary-container text-on-tertiary-container",
    [APPLICATION_STATUS.PASS]: "bg-primary-container text-on-primary-container",
    [APPLICATION_STATUS.FAIL]: "bg-error-container text-on-error-container",
    [JOB_STATUS.ACTIVE]: "bg-primary-fixed text-on-primary-fixed",
    [JOB_STATUS.INACTIVE]: "bg-surface-container-high text-on-surface",
    [JOB_STATUS.CLOSED]: "bg-error-container text-on-error-container"
  };

  return `<span class="px-3 py-1.5 font-label text-xs font-bold rounded-lg ${map[status] || "bg-surface-container text-on-surface"} uppercase tracking-wider">${status || "N/A"}</span>`;
}

/**
 * Render skeleton card for loading state
 * Sử dụng: container.innerHTML = renderSkeletonCard(3);
 */
export function renderSkeletonCard(count = 1) {
  let html = "";
  for (let i = 0; i < count; i++) {
    html += `
      <div class="skeleton-card">
        <div class="skeleton skeleton-img"></div>
        <div class="skeleton-text w-3/4"></div>
        <div class="skeleton-text w-1/2"></div>
      </div>
    `;
  }
  return html;
}

/**
 * Render badge with type
 * Types: default, success, warning, error, info
 * Sử dụng: element.innerHTML = renderBadge("Mới", "info");
 */
export function renderBadge(text, type = "default") {
  const colors = {
    default: "bg-slate-100 text-slate-700",
    success: "bg-green-100 text-green-700",
    warning: "bg-amber-100 text-amber-700",
    error: "bg-red-100 text-red-700",
    info: "bg-blue-100 text-blue-700"
  };
  return `<span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${colors[type] || colors.default}">${text}</span>`;
}

export function renderCandidateNav(active = "home") {
  return `
    <nav class="bg-surface-container-lowest full-width top-0 z-50 border-b border-outline-variant/30 sticky">
      <div class="max-w-7xl mx-auto flex justify-between items-center px-6 md:px-12 h-20">
        <a href="${ROUTES.candidateHome}" class="text-xl font-bold text-primary font-headline flex items-center gap-2 hover:opacity-80 transition-opacity">
           <span class="material-symbols-outlined text-primary bg-primary-fixed p-1.5 rounded-lg">work</span>
           VTT Careers
        </a>
        <div class="hidden md:flex space-x-10 items-center">
            <a class="font-headline font-semibold transition-opacity ${active === 'home' ? 'text-primary border-b-2 border-primary py-2' : 'text-on-surface-variant hover:text-primary'}"
                href="${ROUTES.candidateHome}">Trang chủ</a>
            <a class="font-headline font-semibold transition-opacity ${active === 'jobs' ? 'text-primary border-b-2 border-primary py-2' : 'text-on-surface-variant hover:text-primary'}" 
                href="${ROUTES.candidateJobs}">Việc làm</a>
        </div>
        <div class="flex items-center gap-4">
            <a href="${ROUTES.dashboardLogin}" class="btn-primary !px-6 !py-2.5 !rounded-lg !shadow-none">Nhà Tuyển Dụng</a>
        </div>
      </div>
    </nav>
  `;
}

export function renderSidebar(active = "dashboard") {
  try {
    connectSSE();
  } catch (err) {
    console.error("SSE Connection auto-trigger failed", err);
  }
  const user = getAuthUser();
  const mainItems = [
    { key: "dashboard", label: "Tổng Quan", href: ROUTES.dashboardHome, icon: "dashboard" },
    { key: "jobs", label: "Quản Lý Việc Làm", href: ROUTES.dashboardJobs, icon: "work" },
    { key: "applications", label: "Hồ Sơ Ứng Viên", href: ROUTES.dashboardApplications, icon: "groups" },
    { key: "categories", label: "Danh Mục Công Việc", href: ROUTES.dashboardCategories, icon: "category" }
  ];
  const extItems = [
    { key: "social", label: "AI Social", href: ROUTES.dashboardSocial, icon: "campaign" },
    { key: "notifications", label: "Thông Báo", href: ROUTES.dashboardNotifications, icon: "notifications" },
    { key: "profile", label: "Hồ Sơ Công Ty", href: ROUTES.dashboardProfile, icon: "domain" }
  ];

  return `
    <aside class="w-full lg:w-[280px] shrink-0 bg-surface-container-lowest border-r border-outline-variant/30 min-h-screen flex flex-col hidden lg:flex">
      <div class="px-8 h-20 flex items-center border-b border-outline-variant/30">
        <div class="flex items-center gap-3">
          <div class="bg-primary text-on-primary p-2 rounded-xl flex items-center justify-center">
            <span class="material-symbols-outlined text-xl">admin_panel_settings</span>
          </div>
          <h1 class="text-xl font-extrabold text-on-surface font-headline tracking-tight">HR <span class="text-primary font-light">Workspace</span></h1>
        </div>
      </div>
      <nav class="flex-1 px-4 py-8 space-y-1 overflow-y-auto">
        ${mainItems.map(item => `
          <a href="${item.href}" class="flex items-center gap-4 px-4 py-3 rounded-xl text-sm font-bold font-label transition-all duration-200 ${active === item.key
      ? "bg-secondary-container text-on-secondary-container"
      : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
    }">
            <span class="material-symbols-outlined ${active === item.key ? "text-primary" : "text-outline"}">${item.icon}</span>
            ${item.label}
          </a>
        `).join("")}
        <div class="my-4 mx-4 border-t border-outline-variant/30"></div>
        <p class="px-4 text-[10px] font-bold uppercase tracking-[0.15em] text-on-surface-variant/50 mb-1">Công cụ</p>
        ${extItems.map(item => `
          <a href="${item.href}" class="flex items-center gap-4 px-4 py-3 rounded-xl text-sm font-bold font-label transition-all duration-200 ${active === item.key
        ? "bg-secondary-container text-on-secondary-container"
        : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
      }">
            <span class="material-symbols-outlined ${active === item.key ? "text-primary" : "text-outline"}">${item.icon}</span>
            ${item.label}
          </a>
        `).join("")}
      </nav>
      <div class="p-6 border-t border-outline-variant/30 mt-auto bg-surface-container-low/50">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-full bg-surface-variant flex items-center justify-center shrink-0 border border-outline-variant/50">
            <span class="material-symbols-outlined text-on-surface-variant">domain</span>
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-bold text-on-surface font-headline truncate">${user?.companyName || "Demo Company"}</p>
            <p class="text-xs text-on-surface-variant font-body truncate">${user?.email || "admin@example.com"}</p>
          </div>
        </div>
      </div>
    </aside>
  `;
}
