import axios from 'axios';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
});

// Interceptor to attach Supabase session token
api.interceptors.request.use(
  async (config) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      config.headers.Authorization = `Bearer ${session.access_token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;

export const generateOutfit = async (payload: any) => {
  const { data } = await api.post('/outfits/generate', payload);
  return data;
};

export const saveOutfit = async (payload: any) => {
  const { data } = await api.post('/outfits/save', payload);
  return data;
};

export const getSavedOutfits = async () => {
  const { data } = await api.get('/outfits');
  return data;
};

export const toggleFavorite = async (id: string, is_favorite: boolean) => {
  const { data } = await api.patch(`/outfits/${id}/favorite`, { is_favorite });
  return data;
};

export const deleteOutfit = async (id: string) => {
  const { data } = await api.delete(`/outfits/${id}`);
  return data;
};

export const getWeatherContext = async (lat?: number, lon?: number) => {
  const { data } = await api.get('/weather', { params: { latitude: lat, longitude: lon } });
  return data.weather;
};

export const getAnalytics = async () => {
  const { data } = await api.get('/analytics');
  return data;
};

export const logWear = async (clothing_item_ids: string[]) => {
  const { data } = await api.post('/analytics/wear', { clothing_item_ids });
  return data;
};
