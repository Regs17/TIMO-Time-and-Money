import { apiRequest } from './api';

export const authService = {
  register(payload) {
    return apiRequest('/register', {
      method: 'POST',
      body: payload,
      skipAuth: true,
    });
  },

  login(payload) {
    return apiRequest('/login', {
      method: 'POST',
      body: payload,
      skipAuth: true,
    });
  },

  logout() {
    return apiRequest('/logout', {
      method: 'POST',
    });
  },

  getUser() {
    return apiRequest('/user', {
      method: 'GET',
    });
  },
};
