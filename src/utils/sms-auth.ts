import { NativeModules, Platform, PermissionsAndroid } from 'react-native';
import { API_BASE_URL } from './api';

const { SmsStorageModule } = NativeModules;

export async function syncSmsAuth(token: string, email: string) {
  if (Platform.OS !== 'android') return;
  if (!SmsStorageModule) return;
  try {
    SmsStorageModule.saveAuthData(token, email, API_BASE_URL);
    console.log('[SMS Auth Sync] Successfully synced token and email to native storage.');
  } catch (err) {
    console.error('[SMS Auth Sync] Error syncing auth to native storage:', err);
  }
}

export async function setSmsTrackingEnabled(enabled: boolean) {
  if (Platform.OS !== 'android') return;
  if (!SmsStorageModule) return;
  try {
    SmsStorageModule.setEnabled(enabled);
    console.log('[SMS Auth Sync] Successfully updated SMS tracking enabled state to:', enabled);
  } catch (err) {
    console.error('[SMS Auth Sync] Error updating enabled state:', err);
  }
}

export async function isSmsTrackingEnabled(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;
  if (!SmsStorageModule) return false;
  try {
    return await SmsStorageModule.isEnabled();
  } catch (err) {
    console.error('[SMS Auth Sync] Error checking enabled state:', err);
    return false;
  }
}

export async function requestSmsPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;
  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.RECEIVE_SMS,
      {
        title: 'SMS Tracking Permission',
        message: 'Allow Personal Finance Management to receive transaction messages to automatically log them.',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK',
      }
    );
    const isGranted = granted === PermissionsAndroid.RESULTS.GRANTED;
    if (isGranted) {
      await setSmsTrackingEnabled(true);
    }
    return isGranted;
  } catch (err) {
    console.error('[SMS Permission] Request failed:', err);
    return false;
  }
}
