export const API_BASE = "http://localhost:8080";

export const STORAGE_KEYS = {
  ACCESS_TOKEN: "accessToken",
  REFRESH_TOKEN: "refreshToken",
  USER: "authUser"
};

export const JOB_STATUS = {
  INACTIVE: "INACTIVE",
  ACTIVE: "ACTIVE",
  CLOSED: "CLOSED"
};

export const APPLICATION_STATUS = {
  NEW: "NEW",
  IN_PROCESS: "IN_PROCESS",
  PASS: "PASS",
  FAIL: "FAIL"
};

export const ROUTES = {
  candidateHome: "/candidate/jobs.html?sortBy=updatedAt&sortDir=desc&page=1",
  candidateJobs: "/candidate/jobs.html",
  candidateDetail: "/candidate/job-detail.html",
  dashboardLogin: "/dashboard/login.html",
  dashboardHome: "/dashboard/index.html",
  dashboardJobs: "/dashboard/jobs.html",
  dashboardJobDetail: "/dashboard/job-detail.html",
  dashboardJobForm: "/dashboard/job-form.html",
  dashboardApplications: "/dashboard/applications.html",
  dashboardApplicationDetail: "/dashboard/application-detail.html",
  dashboardCategories: "/dashboard/categories.html",
  dashboardForms: "/dashboard/forms.html",
  dashboardSocial: "/dashboard/social.html",
  dashboardNotifications: "/dashboard/notifications.html",
  dashboardProfile: "/dashboard/profile.html"
};

export const COLOR_TOKENS = {
  primary: "#005da7",
  primaryContainer: "#0076d1",
  success: "#16a34a",
  warning: "#eab308",
  error: "#ba1a1a"
};

