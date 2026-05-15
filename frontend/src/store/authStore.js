import { create } from 'zustand';
import { connectSocket, disconnectSocket } from '../lib/socket';
import api from '../lib/axios';

let storedUser = null;
try {
  const item = localStorage.getItem('qn_user');
  if (item && item !== 'undefined') {
    storedUser = JSON.parse(item);
  }
} catch (e) {
  console.error("Failed to parse stored user", e);
  localStorage.removeItem('qn_user');
}
const storedToken = localStorage.getItem('qn_token') || null;

const useAuthStore = create((set) => ({
  user: (storedUser && typeof storedUser === 'object') ? storedUser : null,
  token: storedToken,
  isLoading: false,

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const { data } = await api.post('/auth/login', { email, password });
      const { user, token } = data;
      
      localStorage.setItem('qn_user', JSON.stringify(user));
      localStorage.setItem('qn_token', token);
      
      if (user && user._id) connectSocket(user._id);
      set({ user, token, isLoading: false });
      return user;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  register: async (name, email, password, role) => {
    set({ isLoading: true });
    try {
      const { data } = await api.post('/auth/register', { name, email, password, role });
      const { user, token } = data;
      
      localStorage.setItem('qn_user', JSON.stringify(user));
      localStorage.setItem('qn_token', token);
      
      if (user && user._id) connectSocket(user._id);
      set({ user, token, isLoading: false });
      return user;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('qn_user');
    localStorage.removeItem('qn_token');
    disconnectSocket();
    set({ user: null, token: null });
  },

  updateUser: (updates) => {
    set((state) => {
      const updated = { ...state.user, ...updates };
      localStorage.setItem('qn_user', JSON.stringify(updated));
      return { user: updated };
    });
  },
}));

export default useAuthStore;
