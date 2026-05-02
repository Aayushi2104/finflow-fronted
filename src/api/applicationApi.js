import api from './axiosInstance';

export const applicationApi = {
  create: (body) =>
    api.post('/gateway/applications', body),
  update: (id, body) =>
    api.put(`/gateway/applications/${id}`, body),
  submit: (id) =>
    api.post(`/gateway/applications/${id}/submit`),
  getMyApplications: () =>
    api.get('/gateway/applications/my'),
  getById: (id) =>
    api.get(`/gateway/applications/${id}`),
  getStatus: (id) =>
    api.get(`/gateway/applications/${id}/status`),
  adminUpdateStatus: (id, status) =>
    api.put(`/gateway/applications/admin/${id}/status?status=${status}`),
};
