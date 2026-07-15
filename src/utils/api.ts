import axios from 'axios';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { Platform } from 'react-native';

// Deployed backend API base URL
const getBaseUrl = () => {
  return 'https://personal-finance-management-utmu.onrender.com/v1';
};

export const API_BASE_URL = getBaseUrl();

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    try {
      const customUrl = await AsyncStorage.getItem('custom_api_url');
      if (customUrl) {
        config.baseURL = customUrl;
      } else {
        config.baseURL = API_BASE_URL;
      }
      
      // Log outgoing API requests to console for debugging
      console.log(`[API Request] ${config.method?.toUpperCase()} to ${config.baseURL}${config.url}`);

      const token = await AsyncStorage.getItem('auth_token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      if (config.headers) {
        config.headers['bypass-tunnel-reminder'] = 'true';
      }
    } catch (e) {
      console.error('Error fetching custom API URL or token', e);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response && error.response.status === 401) {
      console.warn('[API Interceptor] 401 Unauthorized received. Logging out...');
      try {
        await AsyncStorage.multiRemove(['auth_token', 'user_identifier', 'last_login_time']);
        const { useAuthStore } = require('@/store/auth');
        useAuthStore.getState().logout();
      } catch (err) {
        console.error('Failed to trigger automatic logout on 401', err);
      }
    }
    return Promise.reject(error);
  }
);
