package PACKAGE_NAME

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.provider.Telephony
import android.util.Log
import org.json.JSONArray
import org.json.JSONObject

/**
 * Receives incoming SMS messages when the app is in the background or foreground.
 * Filters for bank/transaction SMS and stores them in SharedPreferences so the
 * JS layer can pick them up on the next app foreground event.
 *
 * Registered via the withBankSmsPlugin Expo Config Plugin in the AndroidManifest.
 */
class SmsReceiver : BroadcastReceiver() {

    companion object {
        const val TAG = "PFM_SmsReceiver"
        const val PREFS_NAME = "pfm_sms_prefs"
        const val KEY_ENABLED = "sms_tracking_enabled"
        const val KEY_PENDING_SMS = "pending_bank_sms"
        const val MAX_PENDING = 100
    }

    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Telephony.Sms.Intents.SMS_RECEIVED_ACTION) return

        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        // SMS capture is always active — the toggle UI has been removed.
        // We unconditionally store bank SMS so the JS fetch button can pick them up.

        val messages = Telephony.Sms.Intents.getMessagesFromIntent(intent)
        if (messages.isNullOrEmpty()) return

        val existingJson = prefs.getString(KEY_PENDING_SMS, "[]") ?: "[]"
        val pendingArray = JSONArray(existingJson)
        var added = 0

        for (msg in messages) {
            val body = msg.messageBody ?: continue
            val sender = msg.originatingAddress ?: ""

            if (!isBankSms(body, sender)) continue

            Log.d(TAG, "✅ Bank SMS received from '$sender': ${body.take(60)}...")

            val smsObj = JSONObject().apply {
                put("body", body)
                put("sender", sender)
                put("timestamp", System.currentTimeMillis())
            }
            pendingArray.put(smsObj)
            added++
        }

        if (added > 0) {
            // Trim to MAX_PENDING to avoid unbounded growth
            val trimmed = JSONArray()
            val start = maxOf(0, pendingArray.length() - MAX_PENDING)
            for (i in start until pendingArray.length()) {
                trimmed.put(pendingArray.get(i))
            }
            prefs.edit().putString(KEY_PENDING_SMS, trimmed.toString()).apply()
            Log.d(TAG, "Stored $added bank SMS. Total pending: ${trimmed.length()}")
        }
    }

    /**
     * Quick pre-filter: only store SMS that look like bank transaction alerts.
     * This avoids filling SharedPreferences with non-bank messages.
     */
    private fun isBankSms(body: String, sender: String): Boolean {
        val lowerBody = body.lowercase()
        val lowerSender = sender.lowercase()

        // Typical Indian bank DLT sender codes: HP-HDFCBK, JK-ICICIB, etc.
        val bankSenders = listOf(
            "bank", "hdfc", "sbi", "icici", "axis", "kotak", "pnb",
            "yes", "canara", "boi", "union", "alert", "pay", "upi",
            "txn", "debit", "credit", "neft", "imps", "uco", "idfc"
        )
        val isBankSender = bankSenders.any { lowerSender.contains(it) } ||
                           lowerSender.matches(Regex("^[a-z]{2}-[a-z0-9]+$")) // DLT format

        // Body keywords for transaction SMS
        val bankKeywords = listOf(
            "debited", "credited", "a/c", "acct", "upi", "txn", "transaction",
            "transfer", "neft", "imps", "rtgs", "withdrawn", "deposited",
            "google pay", "phonepe", "paytm", "gpay"
        )
        val isBankBody = bankKeywords.any { lowerBody.contains(it) }

        return isBankSender || isBankBody
    }
}
