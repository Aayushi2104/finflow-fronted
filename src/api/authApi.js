import api from './axiosInstance';

export const authApi = {
  signup: (body) =>
    api.post('/gateway/auth/signup', body),
  login: (body) =>
    api.post('/gateway/auth/login', body),
  getProducts: () =>
    api.get('/gateway/auth/products'),
  getAdminUsers: () =>
    api.get('/gateway/auth/admin/users'),
  updateUser: (id, body) =>
    api.put(`/gateway/auth/admin/users/${id}`, body),
};
