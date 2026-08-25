import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeModules, PermissionsAndroid, Platform, Linking } from 'react-native';
import { API_BASE_URL } from './api';

// Native module is optional — only available in bare workflow / custom dev builds.
// Falls back gracefully to AsyncStorage if null (managed Expo / Expo Go).
const { SmsStorageModule } = NativeModules;

const SMS_TRACKING_KEY = 'pfm_sms_tracking_enabled';

// ─── Sync auth data to native layer (best-effort) ───────────────────────────
export async function syncSmsAuth(token: string, email: string) {
  if (Platform.OS !== 'android') return;
  try {
    if (SmsStorageModule?.saveAuthData) {
      SmsStorageModule.saveAuthData(token, email, API_BASE_URL);
      console.log('[SMS Auth Sync] Synced token/email to native storage.');
    }
  } catch (err) {
    console.warn('[SMS Auth Sync] Native sync skipped (non-critical):', err);
  }
}

// ─── Persist SMS tracking toggle state ──────────────────────────────────────
// Uses AsyncStorage as the primary source of truth so state survives app restarts.
// Also calls the native module if available.
export async function setSmsTrackingEnabled(enabled: boolean): Promise<void> {
  if (Platform.OS !== 'android') return;
  try {
    // Primary: persist to AsyncStorage (works in all environments)
    await AsyncStorage.setItem(SMS_TRACKING_KEY, enabled ? 'true' : 'false');
    console.log('[SMS Tracking] Saved enabled state to AsyncStorage:', enabled);

    // Best-effort: also notify native module if it exists
    if (SmsStorageModule?.setEnabled) {
      SmsStorageModule.setEnabled(enabled);
    }
  } catch (err) {
    console.error('[SMS Tracking] Error saving enabled state:', err);
  }
}

// ─── Read SMS tracking toggle state ─────────────────────────────────────────
// Reads from AsyncStorage (primary). Falls back to native module if needed.
export async function isSmsTrackingEnabled(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;
  try {
    // Primary: read from AsyncStorage
    const stored = await AsyncStorage.getItem(SMS_TRACKING_KEY);
    if (stored !== null) {
      return stored === 'true';
    }

    // Fallback: try native module if AsyncStorage has no value yet
    if (SmsStorageModule?.isEnabled) {
      const nativeResult = await SmsStorageModule.isEnabled();
      return !!nativeResult;
    }

    return false;
  } catch (err) {
    console.error('[SMS Tracking] Error reading enabled state:', err);
    return false;
  }
}

// ─── Request SMS permissions ─────────────────────────────────────────────────
export async function requestSmsPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;
  try {
    const granted = await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.RECEIVE_SMS,
      PermissionsAndroid.PERMISSIONS.READ_SMS,
    ]);

    const receiveGranted =
      granted['android.permission.RECEIVE_SMS'] === PermissionsAndroid.RESULTS.GRANTED;
    const readGranted =
      granted['android.permission.READ_SMS'] === PermissionsAndroid.RESULTS.GRANTED;

    const isGranted = receiveGranted || readGranted;
    if (isGranted) {
      await setSmsTrackingEnabled(true);
    }
    return isGranted;
  } catch (err) {
    console.error('[SMS Permission] Request failed:', err);
    return false;
  }
}

// ─── Open Android Notification Listener Settings ─────────────────────────────
export async function openNotificationListenerSettings() {
  if (Platform.OS !== 'android') return;
  try {
    await Linking.sendIntent('android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS');
  } catch (err) {
    console.warn('[Notification Listener] Could not send intent, falling back to openSettings:', err);
    Linking.openSettings();
  }
}
