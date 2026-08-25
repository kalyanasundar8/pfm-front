// ─── Bank SMS Parser ──────────────────────────────────────────────────────────
// Automatic bank SMS transaction detection and upload.
//
// HOW IT WORKS (after expo run:android):
//  1. SmsReceiver.kt (BroadcastReceiver) fires on EVERY incoming SMS.
//     It stores bank SMS in SharedPreferences immediately — even when app is closed.
//  2. SmsStorageModule (NativeModules) exposes getPendingSms() to read the queue.
//  3. JS reads queue on: app foreground (AppState), startup, and every 30 s.
//  4. Each pending SMS is parsed and uploaded as a transaction, then cleared.
//
// FALLBACK (current dev client without rebuild):
//  5. react-native-get-sms-android inbox polling (if linked)
//  6. react-native-sms-retriever User Consent (shows Android bottom sheet per SMS)

import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, AppStateStatus, NativeModules, Platform } from 'react-native';
import { api } from './api';

const { SmsStorageModule } = NativeModules;

export interface ParsedBankMessage {
  amountPaisa: number;
  type: 'expense' | 'income';
  merchantName: string;
  accountLast4?: string;
  rawMessage: string;
}

// ─── buildResult helper ───────────────────────────────────────────────────────
function buildResult(message: string, lower: string, amountPaisa: number): ParsedBankMessage {
  const isExpense =
    lower.includes('debited') || lower.includes('sent') ||
    lower.includes('paid') || lower.includes('spent') ||
    lower.includes('transferred') || lower.includes('withdraw') ||
    lower.includes('purchase') || lower.includes('deducted');

  const type: 'expense' | 'income' = isExpense ? 'expense' : 'income';

  let merchantName = 'Bank Transaction';
  const vpaMatch = message.match(/(?:to|by|vpa|at|info-|towards)\s+([A-Za-z0-9._%-]+@[A-Za-z0-9._%-]+)/i);
  if (vpaMatch && vpaMatch[1]) {
    merchantName = vpaMatch[1].trim();
  } else if (lower.includes('google pay') || lower.includes('gpay')) {
    merchantName = 'Google Pay Transfer';
  } else if (lower.includes('phonepe')) {
    merchantName = 'PhonePe Transfer';
  } else if (lower.includes('paytm')) {
    merchantName = 'Paytm Transfer';
  } else {
    const merchantMatch = message.match(/(?:to|at|towards)\s+([A-Za-z][A-Za-z0-9 ]{2,24})(?:\s|$|[.,])/i);
    if (merchantMatch && merchantMatch[1]) {
      const candidate = merchantMatch[1].trim();
      const skip = ['ac', 'account', 'your', 'rs', 'inr', 'ref', 'on', 'using', 'via', 'the', 'vpa', 'upi'];
      if (!skip.includes(candidate.toLowerCase())) merchantName = candidate;
    }
  }

  const last4Match = message.match(/(?:a\/c|account|acct|\*\*|x+)\s*(\d{4})\b/i);
  const accountLast4 = last4Match ? last4Match[1] : undefined;

  return { amountPaisa, type, merchantName, accountLast4, rawMessage: message };
}

// ─── Parser ──────────────────────────────────────────────────────────────────
export function parseBankMessage(message: string): ParsedBankMessage | null {
  if (!message) return null;
  const lower = message.toLowerCase();

  const isBankMsg =
    lower.includes('debited') || lower.includes('credited') ||
    lower.includes('sent') || lower.includes('paid') ||
    lower.includes('received') || lower.includes('spent') ||
    lower.includes('vpa') || lower.includes('upi') ||
    lower.includes('google pay') || lower.includes('gpay') ||
    lower.includes('phonepe') || lower.includes('paytm') ||
    lower.includes('transfer') || lower.includes('txn') ||
    lower.includes('transaction') || lower.includes('a/c') ||
    lower.includes('acct') || lower.includes('neft') ||
    lower.includes('imps') || lower.includes('rtgs') ||
    lower.includes('withdrawn') || lower.includes('deposited');

  if (!isBankMsg) return null;

  // Rupee sign U+20B9
  const rupeeMatch = message.match(/\u20b9\s*([\d,]+(?:\.\d{1,2})?)/);
  if (rupeeMatch) {
    const val = parseFloat(rupeeMatch[1].replace(/,/g, ''));
    if (!isNaN(val) && val > 0) return buildResult(message, lower, Math.round(val * 100));
  }

  // Common Indian bank amount patterns
  const amountRegexes = [
    /(?:rs\.?|inr)\s*([\d,]+(?:\.\d{1,2})?)/i,
    /(?:debited|credited|paid|sent|received|spent|transferred|transfer|txn|transaction|amount|of|for|by|with)\s+(?:by\s+|of\s+|for\s+)?(?:rs\.?|inr)?\s*([\d,]+(?:\.\d{1,2})?)/i,
    /([\d,]+(?:\.\d{1,2})?)\s*(?:rs\.?|inr|\/-)/i,
  ];

  for (const regex of amountRegexes) {
    const match = message.match(regex);
    if (match) {
      const val = parseFloat(match[1].replace(/,/g, ''));
      if (!isNaN(val) && val > 0) return buildResult(message, lower, Math.round(val * 100));
    }
  }

  console.log('[Bank SMS Parser] Could not extract amount from:', message.substring(0, 80));
  return null;
}

// ─── Upload parsed transaction to backend ────────────────────────────────────
export async function processAndUploadBankMessage(
  messageText: string,
  token?: string
): Promise<boolean> {
  try {
    const parsed = parseBankMessage(messageText);
    if (!parsed) return false;

    // API interceptor already attaches the token from AsyncStorage,
    // but we also pass it explicitly as a fallback header.
    const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

    let accounts: any[] = [];
    let categories: any[] = [];

    try {
      const [accRes, catRes] = await Promise.all([
        api.get('/accounts', { headers }),
        api.get('/categories', { headers }),
      ]);
      accounts = accRes.data?.data || accRes.data || [];
      categories = catRes.data?.data || catRes.data || [];
      if (!Array.isArray(accounts)) accounts = [];
      if (!Array.isArray(categories)) categories = [];
      console.log(`[Bank SMS] Accounts: ${accounts.length}, Categories: ${categories.length}`);
    } catch (fetchErr: any) {
      console.error('[Bank SMS] Failed to fetch accounts/categories:',
        fetchErr?.response?.status,
        fetchErr?.response?.data || fetchErr?.message
      );
      return false;
    }

    // If user has no account yet, create a default Primary Bank Account
    if (accounts.length === 0) {
      try {
        const createAccRes = await api.post(
          '/accounts',
          { name: 'Primary Bank Account', type: 'bank', balance: 0, currency: 'INR' },
          { headers }
        );
        const createdAcc = createAccRes.data?.data || createAccRes.data;
        if (createdAcc?.id) {
          accounts = [createdAcc];
          console.log('[Bank SMS] Created fallback account:', createdAcc.id);
        }
      } catch (accErr: any) {
        console.error('[Bank SMS] Could not create fallback account:',
          accErr?.response?.status,
          accErr?.response?.data || accErr?.message
        );
      }
    }

    if (accounts.length === 0) {
      console.warn('[Bank SMS] No account available — cannot create transaction.');
      return false;
    }

    const targetAccount = accounts.find(
      (a: any) => parsed.accountLast4 && a.last4 === parsed.accountLast4
    ) || accounts[0];

    let targetCategory: any = null;
    if (parsed.type === 'income') {
      targetCategory = categories.find((c: any) =>
        c.name.toLowerCase().includes('salary') || c.name.toLowerCase().includes('income')
      );
    } else {
      targetCategory = categories.find((c: any) =>
        c.name.toLowerCase().includes('transfer') ||
        c.name.toLowerCase().includes('upi') ||
        c.name.toLowerCase().includes('shopping')
      );
    }
    if (!targetCategory && categories.length > 0) targetCategory = categories[0];

    const note = `Auto-parsed: "${messageText.substring(0, 80)}${messageText.length > 80 ? '...' : ''}"`;
    const txPayload = {
      account_id: targetAccount.id,
      category_id: targetCategory?.id ?? null,
      amount: parsed.amountPaisa,
      type: parsed.type,
      merchant_name: parsed.merchantName,
      transaction_date: new Date().toISOString(),
      note,
    };
    console.log('[Bank SMS] Posting transaction:', JSON.stringify(txPayload));

    const txRes = await api.post('/transactions', txPayload, { headers });
    console.log('[Bank SMS] ✅ Uploaded transaction:', parsed.merchantName, '₹' + (parsed.amountPaisa / 100), 'status:', txRes.status);
    return true;
  } catch (err: any) {
    console.error('[Bank SMS] Upload error:',
      err?.response?.status,
      JSON.stringify(err?.response?.data) || err?.message
    );
    return false;
  }
}

// ─── Source 0: Native readInbox via ContentResolver (primary fetch path) ─────
// Reads SMS inbox directly using Android ContentResolver via SmsStorageModule.
// Does NOT need react-native-get-sms-android — works in any EAS build.
async function readNativeInbox(
  token?: string,
  processedIds: string[] = []
): Promise<{ found: number; uploaded: number; newProcessedIds: string[] }> {
  if (!SmsStorageModule?.readInbox) {
    console.log('[Bank SMS] SmsStorageModule.readInbox not available (needs EAS APK build).');
    return { found: 0, uploaded: 0, newProcessedIds: processedIds };
  }

  try {
    const minDate = Date.now() - 30 * 24 * 60 * 60 * 1000; // last 30 days
    const jsonStr: string = await SmsStorageModule.readInbox(minDate, 300);
    const messages: Array<{ id: string; address: string; body: string; date: number }> =
      JSON.parse(jsonStr);

    console.log(`[Bank SMS] Native inbox read: ${messages.length} messages returned.`);

    let found = 0;
    let uploaded = 0;
    // Only messages that successfully upload are marked processed.
    // Failed uploads will be retried on next fetch.
    const newProcessedIds = [...processedIds];

    for (const msg of messages) {
      const msgId = String(msg.id || msg.date);
      if (processedIds.includes(msgId)) continue;

      const body = msg.body || '';
      if (!body) { newProcessedIds.push(msgId); continue; } // empty — skip permanently

      const parsed = parseBankMessage(body);
      if (!parsed) { newProcessedIds.push(msgId); continue; } // not a bank SMS — skip permanently

      found++;
      console.log('[Bank SMS] Found bank SMS via ContentResolver:', body.substring(0, 60));
      const ok = await processAndUploadBankMessage(body, token);
      if (ok) {
        uploaded++;
        newProcessedIds.push(msgId); // only mark processed when upload succeeds
      }
      // If upload failed, msgId is NOT pushed → will retry on next fetch tap
    }

    console.log(`[Bank SMS] ContentResolver scan: ${found} bank SMS found, ${uploaded} uploaded.`);
    return { found, uploaded, newProcessedIds };
  } catch (err) {
    console.error('[Bank SMS] Error reading native inbox:', err);
    return { found: 0, uploaded: 0, newProcessedIds: processedIds };
  }
}

// ─── Source 1: SmsStorageModule pending queue (filled by BroadcastReceiver) ───
async function processPendingNativeSms(token?: string): Promise<number> {
  if (!SmsStorageModule?.getPendingSms) return 0;
  try {
    const jsonStr: string = await SmsStorageModule.getPendingSms();
    const messages: Array<{ body: string; sender: string; timestamp: number }> = JSON.parse(jsonStr);

    if (!messages || messages.length === 0) return 0;
    console.log(`[Bank SMS] Processing ${messages.length} pending native SMS...`);

    let uploaded = 0;
    for (const msg of messages) {
      if (!msg.body) continue;
      const ok = await processAndUploadBankMessage(msg.body, token);
      if (ok) uploaded++;
    }

    await SmsStorageModule.clearPendingSms();
    if (uploaded > 0) console.log(`[Bank SMS] Uploaded ${uploaded} transactions from native queue.`);
    return uploaded;
  } catch (err) {
    console.error('[Bank SMS] Error draining native SMS queue:', err);
    return 0;
  }
}

// ─── Source 2: react-native-get-sms-android inbox reading ────────────────────
const PROCESSED_MSG_IDS_KEY = 'pfm_processed_sms_ids';
let isScanRunning = false;

export async function syncSmsInbox(
  token?: string
): Promise<{ found: number; uploaded: number }> {
  if (Platform.OS !== 'android') return { found: 0, uploaded: 0 };
  if (isScanRunning) return { found: 0, uploaded: 0 };

  isScanRunning = true;
  const effectiveToken = token || _currentToken;

  try {
    const processedStr = await AsyncStorage.getItem(PROCESSED_MSG_IDS_KEY);
    const processedIds: string[] = processedStr ? JSON.parse(processedStr) : [];

    // ── Source 0: Native ContentResolver inbox read (primary — works in EAS APK) ──
    const nativeResult = await readNativeInbox(effectiveToken, processedIds);

    let totalFound = nativeResult.found;
    let totalUploaded = nativeResult.uploaded;
    let mergedProcessedIds = nativeResult.newProcessedIds;

    // ── Source 1: Drain pending queue from BroadcastReceiver (background SMS) ──
    const pendingUploaded = await processPendingNativeSms(effectiveToken);
    totalUploaded += pendingUploaded;

    // ── Source 2: react-native-get-sms-android (secondary fallback) ─────────
    if (totalFound === 0) {
      try {
        let SmsAndroid: any = null;
        try {
          const mod = require('react-native-get-sms-android');
          if (mod && (mod.default?.list || mod.list)) {
            SmsAndroid = mod.default || mod;
          }
        } catch (_) {}

        if (SmsAndroid && typeof SmsAndroid.list === 'function') {
          const minDate = Date.now() - 30 * 24 * 60 * 60 * 1000;
          await new Promise<void>((resolve2) => {
            SmsAndroid.list(
              JSON.stringify({ box: 'inbox', minDate, maxCount: 200 }),
              (fail: string) => {
                console.warn('[Bank SMS] Fallback inbox read failed:', fail);
                resolve2();
              },
              async (count: number, smsList: string) => {
                try {
                  const messages: any[] = JSON.parse(smsList);
                  console.log(`[Bank SMS] Fallback scan: ${count} messages`);
                  for (const msg of messages) {
                    const msgId = String(msg._id || msg.id || msg.date);
                    if (mergedProcessedIds.includes(msgId)) continue;
                    const body: string = msg.body || '';
                    if (!body) { mergedProcessedIds.push(msgId); continue; }
                    const parsed = parseBankMessage(body);
                    if (!parsed) { mergedProcessedIds.push(msgId); continue; }
                    totalFound++;
                    const ok = await processAndUploadBankMessage(body, effectiveToken);
                    if (ok) totalUploaded++;
                    mergedProcessedIds.push(msgId);
                  }
                } catch (_) {}
                resolve2();
              }
            );
          });
        }
      } catch (_) {}
    }

    // Persist processed IDs (cap at 500)
    const trimmed = mergedProcessedIds.length > 500
      ? mergedProcessedIds.slice(-500)
      : mergedProcessedIds;
    await AsyncStorage.setItem(PROCESSED_MSG_IDS_KEY, JSON.stringify(trimmed));

    console.log(`[Bank SMS] syncSmsInbox done: found=${totalFound} uploaded=${totalUploaded}`);
    isScanRunning = false;
    return { found: totalFound, uploaded: totalUploaded };
  } catch (err) {
    console.error('[Bank SMS] syncSmsInbox error:', err);
    isScanRunning = false;
    return { found: 0, uploaded: 0 };
  }
}

// ─── Source 3: SMS User Consent (real-time, shows bottom sheet per message) ──
// Works with existing dev client build, no rebuild needed.
async function registerSmsUserConsent(token?: string): Promise<void> {
  try {
    const mod = require('react-native-sms-retriever');
    const SmsRetriever = mod?.default || mod;
    if (!SmsRetriever) return;

    SmsRetriever.removeSmsListener?.();

    if (SmsRetriever.startSmsUserConsent) {
      await SmsRetriever.startSmsUserConsent(null);
    } else if (SmsRetriever.startSmsRetriever) {
      await SmsRetriever.startSmsRetriever();
    }

    SmsRetriever.addSmsListener((event: any) => {
      if (event?.message) {
        console.log('[Bank SMS] User Consent SMS captured:', event.message.substring(0, 60));
        processAndUploadBankMessage(event.message, token || _currentToken);
      }
    });
  } catch (_) {}
}

// ─── Listener management ─────────────────────────────────────────────────────
let _currentToken: string | undefined;
let inboxPollInterval: ReturnType<typeof setInterval> | null = null;
let appStateSubscription: any = null;
export let isListening = false;

export function resetSmsListenerFlag(): void {
  isListening = false;
}

export async function startAutomaticSmsListener(token?: string): Promise<void> {
  if (Platform.OS !== 'android') return;
  _currentToken = token;

  // Drain any SMS collected by the native BroadcastReceiver while app was closed
  syncSmsInbox(token);

  // Re-register User Consent for real-time incoming SMS
  registerSmsUserConsent(token);

  // AppState: drain queue + re-open User Consent window every time app foregrounds
  if (appStateSubscription) { appStateSubscription.remove(); appStateSubscription = null; }
  appStateSubscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
    if (nextState === 'active') {
      syncSmsInbox(_currentToken);
      registerSmsUserConsent(_currentToken);
    }
  });

  // 30 s interval while app is actively open (catches fast senders)
  if (inboxPollInterval) { clearInterval(inboxPollInterval); inboxPollInterval = null; }
  inboxPollInterval = setInterval(() => {
    syncSmsInbox(_currentToken);
  }, 30_000);

  isListening = true;
  console.log('[Bank SMS] Listener active: NativeReceiver + UserConsent + AppState + 30s interval.');
}

export function stopAutomaticSmsListener(): void {
  if (inboxPollInterval) { clearInterval(inboxPollInterval); inboxPollInterval = null; }
  if (appStateSubscription) { appStateSubscription.remove(); appStateSubscription = null; }
  try {
    const mod = require('react-native-sms-retriever');
    (mod?.default || mod)?.removeSmsListener?.();
  } catch (_) {}
  isListening = false;
  _currentToken = undefined;
  console.log('[Bank SMS] Listener stopped.');
}
