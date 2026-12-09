import { Platform } from 'react-native';

export const ENV = {
  API_BASE_URL:
    Platform.OS === 'android'
      ? 'http://10.0.2.2:3001/api/v1'
      : 'http://localhost:3001/api/v1',
  REQUEST_TIMEOUT_MS: 15000,
} as const;
