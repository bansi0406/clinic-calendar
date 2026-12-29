import { create } from 'zustand';
import { api } from './api.js';

export const useStore = create((set) => ({
  appointments: [],
  loading: false,
  error: '',
  load: async () => {
    set({ loading: true, error: '' });
    try {
      set({ appointments: await api('/appointments'), loading: false });
    } catch (e) {
      set({ error: e.message, loading: false });
    }
  },
}));