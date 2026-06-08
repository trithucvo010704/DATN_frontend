export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function formatDate(value?: string | Date | null) {
  if (!value) return "--";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "--";
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatCurrency(from?: number | string | null, to?: number | string | null, unit = "VND") {
  if ((from === null || from === undefined || from === "") && (to === null || to === undefined || to === "")) {
    return "Thoa thuan";
  }

  const render = (value: number | string | null | undefined) => {
    if (value === null || value === undefined || value === "") return "";
    const amount = Number(value);
    return Number.isNaN(amount) ? String(value) : amount.toLocaleString("vi-VN");
  };

  const fromText = render(from);
  const toText = render(to);
  if (fromText && toText) return `${fromText} - ${toText} ${unit}`;
  if (fromText) return `Tu ${fromText} ${unit}`;
  return `Den ${toText} ${unit}`;
}

export function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Da co loi xay ra";
}

export function timeAgo(value?: string | Date | null) {
  if (!value) return "--";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "--";
  const diffMs = Date.now() - date.getTime();
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "Vua xong";
  if (minutes < 60) return `${minutes} phut truoc`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} gio truoc`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} ngay truoc`;
  return formatDate(date);
}
