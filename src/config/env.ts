export const ENV = {
  // Uses localhost:3001 (works on iOS Simulator and physical Android USB devices with `adb reverse tcp:3001 tcp:3001`).
  // For Android Studio Emulator without adb reverse, use 'http://10.0.2.2:3001/api/v1'.
  API_BASE_URL: 'http://localhost:3001/api/v1',
  REQUEST_TIMEOUT_MS: 20000,
} as const;
