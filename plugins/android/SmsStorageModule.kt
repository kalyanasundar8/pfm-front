package PACKAGE_NAME

import android.content.Context
import android.content.SharedPreferences
import android.database.Cursor
import android.net.Uri
import android.util.Log
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import org.json.JSONArray
import org.json.JSONObject

/**
 * Native module exposed to React Native JS.
 * Provides access to SharedPreferences for SMS tracking state and pending SMS queue.
 * Also exposes readInbox() to directly query the SMS ContentResolver — this powers
 * the manual "Fetch Transactions" button without needing react-native-get-sms-android.
 *
 * JS usage:
 *   import { NativeModules } from 'react-native';
 *   const { SmsStorageModule } = NativeModules;
 *   const pending = await SmsStorageModule.getPendingSms(); // JSON string array
 *   const inbox   = await SmsStorageModule.readInbox(minTimestamp, maxCount);
 *   await SmsStorageModule.clearPendingSms();
 */
class SmsStorageModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    companion object {
        private const val TAG = "PFM_SmsStorageModule"
        private const val PREFS_NAME = "pfm_sms_prefs"
        private const val KEY_ENABLED = "sms_tracking_enabled"
        private const val KEY_PENDING_SMS = "pending_bank_sms"
        private const val KEY_AUTH_TOKEN = "pfm_auth_token"
        private const val KEY_USER_EMAIL = "pfm_user_email"
        private const val KEY_API_URL = "pfm_api_url"
    }

    override fun getName(): String = "SmsStorageModule"

    private fun getPrefs(): SharedPreferences =
        reactApplicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    // ── Tracking toggle ──────────────────────────────────────────────────────

    @ReactMethod
    fun setEnabled(enabled: Boolean) {
        getPrefs().edit().putBoolean(KEY_ENABLED, enabled).apply()
        Log.d(TAG, "SMS tracking enabled: $enabled")
    }

    @ReactMethod
    fun isEnabled(promise: Promise) {
        try {
            promise.resolve(getPrefs().getBoolean(KEY_ENABLED, false))
        } catch (e: Exception) {
            promise.reject("ERR_IS_ENABLED", e.message)
        }
    }

    // ── Auth data sync ───────────────────────────────────────────────────────

    @ReactMethod
    fun saveAuthData(token: String, email: String, apiUrl: String) {
        getPrefs().edit()
            .putString(KEY_AUTH_TOKEN, token)
            .putString(KEY_USER_EMAIL, email)
            .putString(KEY_API_URL, apiUrl)
            .apply()
        Log.d(TAG, "Auth data saved for email=$email")
    }

    // ── Pending SMS queue (filled by SmsReceiver BroadcastReceiver) ──────────

    /**
     * Returns a JSON string representing an array of pending bank SMS objects:
     * [{ "body": "...", "sender": "...", "timestamp": 1234567890 }, ...]
     */
    @ReactMethod
    fun getPendingSms(promise: Promise) {
        try {
            val json = getPrefs().getString(KEY_PENDING_SMS, "[]") ?: "[]"
            promise.resolve(json)
        } catch (e: Exception) {
            promise.reject("ERR_GET_PENDING", e.message)
        }
    }

    /** Clears all pending SMS after the JS layer has processed them. */
    @ReactMethod
    fun clearPendingSms(promise: Promise) {
        try {
            getPrefs().edit().putString(KEY_PENDING_SMS, "[]").apply()
            promise.resolve(null)
        } catch (e: Exception) {
            promise.reject("ERR_CLEAR_PENDING", e.message)
        }
    }

    // ── Direct inbox read (powers the "Fetch Transactions" button) ────────────

    /**
     * Reads the SMS inbox using ContentResolver.
     * Does NOT need react-native-get-sms-android — uses Android's built-in SMS provider.
     *
     * @param minTimestamp  Only return SMS after this epoch-millisecond timestamp.
     *                      Pass 0 to get everything (capped at maxCount).
     * @param maxCount      Maximum number of messages to return (e.g. 200).
     * @param promise       Resolves with a JSON string: array of
     *                      { id, address, body, date } objects.
     */
    @ReactMethod
    fun readInbox(minTimestamp: Double, maxCount: Double, promise: Promise) {
        try {
            val ctx = reactApplicationContext
            val uri = Uri.parse("content://sms/inbox")
            val projection = arrayOf("_id", "address", "body", "date")
            val selection = if (minTimestamp > 0) "date >= ?" else null
            val selectionArgs = if (minTimestamp > 0) arrayOf(minTimestamp.toLong().toString()) else null
            val sortOrder = "date DESC"

            val cursor: Cursor? = ctx.contentResolver.query(
                uri, projection, selection, selectionArgs, sortOrder
            )

            val result = JSONArray()
            var count = 0
            val limit = maxCount.toInt().coerceIn(1, 500)

            cursor?.use {
                val idIdx   = it.getColumnIndex("_id")
                val addrIdx = it.getColumnIndex("address")
                val bodyIdx = it.getColumnIndex("body")
                val dateIdx = it.getColumnIndex("date")

                while (it.moveToNext() && count < limit) {
                    val obj = JSONObject()
                    obj.put("id",      if (idIdx   >= 0) it.getString(idIdx)   else "")
                    obj.put("address", if (addrIdx >= 0) it.getString(addrIdx) else "")
                    obj.put("body",    if (bodyIdx >= 0) it.getString(bodyIdx) else "")
                    obj.put("date",    if (dateIdx >= 0) it.getLong(dateIdx)   else 0L)
                    result.put(obj)
                    count++
                }
            }

            Log.d(TAG, "readInbox: returned $count messages (minTs=${minTimestamp.toLong()})")
            promise.resolve(result.toString())
        } catch (e: Exception) {
            Log.e(TAG, "readInbox error: ${e.message}")
            promise.reject("ERR_READ_INBOX", e.message)
        }
    }
}

