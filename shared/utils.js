export function formatDate(input) {
  if (!input) return "-";
  const dt = new Date(input);
  if (Number.isNaN(dt.getTime())) return "-";
  return dt.toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" });
}

export function formatDateInput(input) {
  if (!input) return "";
  const dt = new Date(input);
  if (Number.isNaN(dt.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
}

export function formatCurrency(from, to, unit = "VND") {
  const format = (v) => {
    if (v === null || v === undefined) return "";
    return new Intl.NumberFormat("vi-VN").format(v);
  };

  if (from && to) return `${format(from)} - ${format(to)} ${unit}`;
  if (from) return `Tu ${format(from)} ${unit}`;
  if (to) return `Den ${format(to)} ${unit}`;
  return "Thuong luong";
}

export function slugify(input = "") {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function debounce(fn, wait = 250) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

export function escapeHtml(input = "") {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function timeAgo(input) {
  if (!input) return "-";
  const value = new Date(input).getTime();
  if (Number.isNaN(value)) return "-";
  const diff = Date.now() - value;
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < hour) return `${Math.max(1, Math.floor(diff / minute))} phút trước`;
  if (diff < day) return `${Math.max(1, Math.floor(diff / hour))} giờ trước`;
  return `${Math.max(1, Math.floor(diff / day))} ngày trước`;
}

