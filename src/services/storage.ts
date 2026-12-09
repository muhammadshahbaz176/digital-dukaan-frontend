import AsyncStorage from '@react-native-async-storage/async-storage';

const memoryFallback = new Map<string, string>();

export const safeStorage = {
  async getItem(key: string): Promise<string | null> {
    try {
      if (typeof AsyncStorage?.getItem === 'function') {
        return await AsyncStorage.getItem(key);
      }
    } catch {
      // Fallback to in-memory storage in test/headless environments
    }
    return memoryFallback.get(key) ?? null;
  },

  async setItem(key: string, value: string): Promise<void> {
    memoryFallback.set(key, value);
    try {
      if (typeof AsyncStorage?.setItem === 'function') {
        await AsyncStorage.setItem(key, value);
      }
    } catch {
      // Ignore native bridge errors in tests
    }
  },

  async removeItem(key: string): Promise<void> {
    memoryFallback.delete(key);
    try {
      if (typeof AsyncStorage?.removeItem === 'function') {
        await AsyncStorage.removeItem(key);
      }
    } catch {
      // Ignore native bridge errors in tests
    }
  },
};
