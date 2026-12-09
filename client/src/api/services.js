import api from "./axios";

// Each function maps 1:1 to an Express route in server/routes.
// Components never build URLs themselves - they call these.

export const authApi = {
  register: (data) => api.post("/auth/register", data).then((r) => r.data),
  registerHospital: (data) => api.post("/auth/register-hospital", data).then((r) => r.data),
  login: (data) => api.post("/auth/login", data).then((r) => r.data),
  me: () => api.get("/auth/me").then((r) => r.data),
};

export const userApi = {
  updateProfile: (data) => api.put("/users/profile", data).then((r) => r.data),
  uploadAvatar: (file) => {
    const form = new FormData();
    form.append("avatar", file);
    return api.put("/users/avatar", form, { headers: { "Content-Type": "multipart/form-data" } }).then((r) => r.data);
  },
};

export const hospitalApi = {
  list: () => api.get("/hospitals").then((r) => r.data.hospitals),
  stats: () => api.get("/stats").then((r) => r.data),
};

export const emergencyApi = {
  create: (data) => api.post("/emergencies", data).then((r) => r.data),
  mine: (status = "all") => api.get("/emergencies/mine", { params: { status } }).then((r) => r.data.requests),
  matches: (type = "all") => api.get("/emergencies/matches", { params: { type } }).then((r) => r.data),
  accepted: () => api.get("/emergencies/accepted").then((r) => r.data.requests),
  forHospital: (status = "all") => api.get("/emergencies/hospital", { params: { status } }).then((r) => r.data.requests),
  get: (id) => api.get(`/emergencies/${id}`).then((r) => r.data.request),
  accept: (id) => api.patch(`/emergencies/${id}/accept`).then((r) => r.data),
  complete: (id) => api.patch(`/emergencies/${id}/complete`).then((r) => r.data),
  cancel: (id) => api.patch(`/emergencies/${id}/cancel`).then((r) => r.data),
};

export const donationApi = {
  create: (data) => api.post("/donations", data).then((r) => r.data),
  mine: (status = "All") => api.get("/donations/mine", { params: { status } }).then((r) => r.data.donations),
  forHospital: (status = "All") => api.get("/donations/hospital", { params: { status } }).then((r) => r.data),
  decide: (id, status) => api.patch(`/donations/${id}/status`, { status }).then((r) => r.data),
};

export const notificationApi = {
  list: () => api.get("/notifications").then((r) => r.data),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch("/notifications/read-all"),
};
