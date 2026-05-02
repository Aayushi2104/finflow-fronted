import axios from 'axios';
import { store } from '../store';
import { clearUser } from '../store/slices/authSlice';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/';

const api = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15_000,
});

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = store.getState().auth.user?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 and normalise error messages
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      store.dispatch(clearUser());
      window.location.replace('/login');
    }
    
    let errorData = error.response?.data?.message || error.response?.data;
    
    // If errorData is a string containing HTML (like Nginx 502 page), don't use it as the message
    if (typeof errorData === 'string' && errorData.includes('<html')) {
      errorData = `Gateway Error (${error.response?.status || '502'}): The server is still starting or unreachable. Please refresh in a moment.`;
    }

    const message =
      typeof errorData === 'object' ? JSON.stringify(errorData) : 
      (errorData || (error.code === 'ERR_NETWORK' ? 'Server could not be reached' : `Error ${error.response?.status || ''}: An unexpected error occurred`));
    
    return Promise.reject(new Error(message));
  }
);

export default api;
