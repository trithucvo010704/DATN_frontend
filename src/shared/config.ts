export const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "https://datn-backend-harp.render.com";

export const STORAGE_KEYS = {
  ACCESS_TOKEN: "accessToken",
  REFRESH_TOKEN: "refreshToken",
  USER: "authUser",
  THEME: "theme"
};

export const JOB_STATUS = {
  INACTIVE: "INACTIVE",
  ACTIVE: "ACTIVE",
  CLOSED: "CLOSED"
} as const;

export type JobStatus = typeof JOB_STATUS[keyof typeof JOB_STATUS];

export const APPLICATION_STATUS = {
  NEW: "NEW",
  IN_PROCESS: "IN_PROCESS",
  PASS: "PASS",
  FAIL: "FAIL"
} as const;

export type ApplicationStatus = typeof APPLICATION_STATUS[keyof typeof APPLICATION_STATUS];

export const ROUTES = {
  candidateHome: "/",
  candidateJobs: "/jobs",
  candidateDetail: (id: string | number) => `/jobs/${id}`,
  dashboardLogin: "/dashboard/login",
  dashboardHome: "/dashboard",
  dashboardJobs: "/dashboard/jobs",
  dashboardJobDetail: (id: string | number) => `/dashboard/jobs/${id}`,
  dashboardJobForm: (id?: string | number) => id ? `/dashboard/jobs/${id}/edit` : "/dashboard/jobs/create",
  dashboardApplications: "/dashboard/applications",
  dashboardApplicationDetail: (id: string | number) => `/dashboard/applications/${id}`,
  dashboardCategories: "/dashboard/categories",
  dashboardForms: "/dashboard/forms",
  dashboardSocial: "/dashboard/social",
  dashboardNotifications: "/dashboard/notifications",
  dashboardProfile: "/dashboard/profile"
};
