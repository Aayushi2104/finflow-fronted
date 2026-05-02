import api from './axiosInstance';

export const documentApi = {
  upload: (formData, onProgress) =>
    api.post('/gateway/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => onProgress?.(Math.round((e.loaded * 100) / (e.total ?? 1))),
    }),
  getMyDocuments: () =>
    api.get('/gateway/documents/my'),
  getByApplication: (applicationId) =>
    api.get(`/gateway/documents/application/${applicationId}`),
  getByApplicationAdmin: (applicationId) =>
    api.get(`/gateway/documents/admin/application/${applicationId}`),
  getPendingAdmin: () =>
    api.get('/gateway/documents/admin/pending'),
  verifyDocument: (id, body) =>
    api.put(`/gateway/documents/admin/${id}/verify`, body),
};
