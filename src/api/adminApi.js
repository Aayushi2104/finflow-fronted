import api from './axiosInstance';

export const adminApi = {
  getAllApplications: () =>
    api.get('/gateway/admin/applications'),
  getApplicationById: (id) =>
    api.get(`/gateway/admin/applications/${id}`),
  updateApplicationStatus: (id, status, comment) =>
    api.put(`/gateway/admin/applications/${id}/status?status=${encodeURIComponent(status)}${comment ? `&comment=${encodeURIComponent(comment)}` : ''}`),
  makeDecision: (id, body) =>
    api.post(`/gateway/admin/applications/${id}/decision`, body),
  getUsers: () =>
    api.get('/gateway/admin/users'),
  getFullReport: () =>
    api.get('/gateway/admin/reports'),
  getTodayReport: () =>
    api.get('/gateway/admin/reports/today'),
  getDayReport: (date) =>
    api.get(`/gateway/admin/reports/day?date=${date}`),
  evictCache: () =>
    api.post(`/gateway/admin/cache/evict`),
};
