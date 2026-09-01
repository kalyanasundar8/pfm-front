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
  bankName?: string;
  accountLast4?: string;
  upiRef?: string;          // UPI transaction ref for deduplication
  transactionDate?: Date;   // actual date from SMS text (not fetch time)
  rawMessage: string;
}

// ─── Type detection ──────────────────────────────────────────────────────────
//
// Indian bank SMS rules:
// 1. Mandate execution ("mandate has been successfully executed... debited with Rs...") = EXPENSE
// 2. Normal UPI/Debit ("Your A/c No.XXXX is debited with Rs... and ... A/c is credited") = EXPENSE (user account debited)
// 3. Normal Credit / Income ("Your A/c No.XXXX is credited with Rs..." / "SB XXXX Credited by Rs...") = INCOME
function detectType(lower: string): 'expense' | 'income' {
  // RULE 1: Mandate executed = expense
  if (lower.includes('mandate') && (lower.includes('debited') || lower.includes('executed'))) {
    return 'expense';
  }

  // RULE 2: User's account was debited -> EXPENSE (even if receiver's account is credited)
  const hasUserDebited =
    lower.includes('is debited') ||
    lower.includes('has been debited') ||
    lower.includes('was debited') ||
    lower.includes('account has been debited') ||
    lower.includes('debited from') ||
    lower.includes('debited with') ||
    lower.includes('debited for');

  if (hasUserDebited) {
    return 'expense';
  }

  // RULE 3: User's account was credited -> INCOME
  const hasUserCredited =
    lower.includes('is credited') ||
    lower.includes('has been credited') ||
    lower.includes('was credited') ||
    lower.includes('account has been credited') ||
    lower.includes('credited to your') ||
    lower.includes('credited to a/c') ||
    lower.includes('credited by') ||
    lower.includes('credited with') ||
    lower.includes('received in');

  if (hasUserCredited) {
    return 'income';
  }

  // RULE 4: General debit / spending keywords
  if (
    lower.includes('debited') ||
    lower.includes('sent') ||
    lower.includes('paid') ||
    lower.includes('spent') ||
    lower.includes('withdrawn') ||
    lower.includes('purchase') ||
    lower.includes('deducted') ||
    lower.includes('transfer to')
  ) {
    return 'expense';
  }

  // RULE 5: General income / deposit keywords
  if (lower.includes('credited') || lower.includes('received') || lower.includes('deposited')) {
    return 'income';
  }

  // Default: expense
  return 'expense';
}


// ─── Date extraction from SMS text ───────────────────────────────────────────
// Tries to extract the actual transaction date embedded in the SMS body.
// Supports DD-MM-YYYY, DD/MM/YYYY, DD-MM-YY, DD/MM/YY, 23-Aug-2026, 23 Aug 26, etc.
function extractTransactionDate(message: string, smsTimestamp?: number): Date {
  // Pattern 1: DD-MM-YYYY or DD/MM/YYYY or DD-MM-YY or DD/MM/YY (e.g. 23-08-2026, 23-08-26, 23/08/26)
  const dmyMatch = message.match(/\b(\d{1,2})[\-\/](\d{1,2})[\-\/](\d{2,4})\b/);
  if (dmyMatch) {
    const day = parseInt(dmyMatch[1], 10);
    const month = parseInt(dmyMatch[2], 10) - 1;
    let year = parseInt(dmyMatch[3], 10);
    if (year < 100) year += 2000;
    if (month >= 0 && month <= 11 && day >= 1 && day <= 31 && year >= 2020 && year <= 2035) {
      // Set to 12:00 PM local to prevent timezone date-shifts
      const d = new Date(year, month, day, 12, 0, 0);
      if (!isNaN(d.getTime())) return d;
    }
  }

  // Pattern 2: DD-MMM-YYYY or DD-MMM-YY or DD MMM YYYY (e.g. 23-Aug-2026, 23-Aug-26, 23 Aug 26)
  const MONTHS = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
  const monthNameMatch = message.match(
    /\b(\d{1,2})[\s\-\.](jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s\-\.\,]*(\d{2,4})?\b/i
  );
  if (monthNameMatch) {
    const day = parseInt(monthNameMatch[1], 10);
    const month = MONTHS.indexOf(monthNameMatch[2].substring(0, 3).toLowerCase());
    let year = monthNameMatch[3] ? parseInt(monthNameMatch[3], 10) : new Date().getFullYear();
    if (year < 100) year += 2000;
    if (month >= 0 && day >= 1 && day <= 31 && year >= 2020 && year <= 2035) {
      const d = new Date(year, month, day, 12, 0, 0);
      if (!isNaN(d.getTime())) return d;
    }
  }

  // Pattern 3: YYYY-MM-DD
  const isoMatch = message.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10);
    const month = parseInt(isoMatch[2], 10) - 1;
    const day = parseInt(isoMatch[3], 10);
    if (year >= 2020 && month >= 0 && month <= 11 && day >= 1 && day <= 31) {
      const d = new Date(year, month, day, 12, 0, 0);
      if (!isNaN(d.getTime())) return d;
    }
  }

  // Fallback: use SMS inbox timestamp if provided
  if (smsTimestamp && smsTimestamp > 0) return new Date(smsTimestamp);

  return new Date();
}

// ─── buildResult helper ───────────────────────────────────────────────────────
function buildResult(
  message: string,
  lower: string,
  amountPaisa: number,
  smsTimestamp?: number
): ParsedBankMessage {
  const type = detectType(lower);

  let merchantName = 'Bank Transaction';

  // 1. Check for UPI VPA (e.g. linked to shivashivaya0305@okicici)
  const vpaMatch = message.match(/(?:linked to|to|by|vpa|at|info-|towards)\s+([A-Za-z0-9._%-]+@[A-Za-z0-9._%-]+)/i);
  if (vpaMatch && vpaMatch[1]) {
    merchantName = vpaMatch[1].trim();
  }
  // 2. Check for Mandate entity (e.g. "towards Google Cloud for the UPI Mandate" -> "Google Cloud")
  else if (lower.includes('towards') || lower.includes('paid to')) {
    const towardsMatch = message.match(/(?:towards|paid to)\s+([A-Za-z0-9\s&]{2,30}?)(?:\s+(?:for|from|on|via|under)\b|\s*,|\s*\.|\s*$)/i);
    if (towardsMatch && towardsMatch[1]) {
      const candidate = towardsMatch[1].trim();
      if (!['the', 'your', 'account', 'a/c', 'upi'].includes(candidate.toLowerCase())) {
        merchantName = candidate;
      }
    }
  }

  // 3. Known Payment Apps
  if (merchantName === 'Bank Transaction') {
    if (lower.includes('google pay') || lower.includes('gpay')) {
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
  }

  // Clean trailing filler words from merchant name
  merchantName = merchantName.replace(/\s+(for|from|on|via|to|the)\b.*$/i, '').trim();

  const last4Match = message.match(/(?:a\/c|account|acct|\*\*|x+)\s*(\d{4})\b/i);
  const accountLast4 = last4Match ? last4Match[1] : undefined;

  // Extract Bank Name (e.g. -TMB, - TMB, IOB, HDFC, SBI, etc.)
  const bankMatch = message.match(/(?:-|\b)(TMB|IOB|HDFC|ICICI|SBI|AXIS|KOTAK|CANARA|PNB|BOB|YESB|IDFC|INDUSIND)\b/i);
  const bankName = bankMatch ? bankMatch[1].toUpperCase() : undefined;

  // Extract UPI Ref / RRN for backend deduplication (unique index on upi_ref)
  // Handles: RRN 621324875025, UPI Ref No.127456284339, Ref No: 128359074937, etc.
  const upiRefMatch = message.match(
    /(?:upi\s*ref(?:erence)?\s*(?:no\.?|num(?:ber)?)?|ref(?:erence)?\s*no\.?|rrn\s*[:\-]?\s*|txn\s*(?:id|no\.?)|transaction\s*(?:id|no\.?))\s*[:\-]?\s*([A-Za-z0-9]{8,})/i
  );
  const upiRef = upiRefMatch ? upiRefMatch[1] : undefined;

  // Extract transaction date from SMS text
  const transactionDate = extractTransactionDate(message, smsTimestamp);

  return { amountPaisa, type, merchantName, bankName, accountLast4, upiRef, transactionDate, rawMessage: message };
}

// ─── Parser ──────────────────────────────────────────────────────────────────
// Extracts amount in RUPEES from SMS text, then converts to paisa (* 100).
// Indian bank SMS always quote in rupees (e.g. Rs.160, INR 899, ₹1).
export function parseBankMessage(message: string, smsTimestamp?: number): ParsedBankMessage | null {
  if (!message) return null;
  const lower = message.toLowerCase();

  // 1. MANDATE VALIDATION RULE:
  // If a message has "mandate", it is ONLY a valid transaction if it was EXECUTED and contains "debited" or "credited".
  // If it contains "created", "register", "set for", "frequency", "aspresented", or lacks debited/credited -> REJECT AS TRASH / PROMOTION.
  if (lower.includes('mandate')) {
    if (
      lower.includes('created') ||
      lower.includes('register') ||
      lower.includes('set for') ||
      lower.includes('will be debited') ||
      lower.includes('frequency') ||
      lower.includes('aspresented') ||
      (!lower.includes('debited') && !lower.includes('credited'))
    ) {
      return null;
    }
  }

  // 2. STRICT DEBIT / CREDIT REQUIREMENT:
  // Every valid transaction MUST explicitly contain debit/debited or credit/credited/deposited.
  const hasDebit =
    lower.includes('debited') ||
    lower.includes('debit') ||
    lower.includes('dr.') ||
    lower.includes('is debited') ||
    lower.includes('has been debited');

  const hasCredit =
    lower.includes('credited') ||
    lower.includes('credit') ||
    lower.includes('cr.') ||
    lower.includes('is credited') ||
    lower.includes('has been credited') ||
    lower.includes('deposited');

  // If the message has neither debit nor credit, it is NOT a transaction (reject promo, OTP, limits, requests)
  if (!hasDebit && !hasCredit) {
    return null;
  }

  // 3. REJECT non-transaction notices & future alerts
  const isIgnored =
    lower.includes('mandate is successfully created') ||
    lower.includes('mandate created') ||
    lower.includes('mandate registered') ||
    lower.includes('mandate registration') ||
    lower.includes('upcoming mandate set for') ||
    lower.includes('mandate set for') ||
    lower.includes('mandate request') ||
    lower.includes('will be debited') ||      // Future reminder, not executed yet
    lower.includes('cooling period limit') ||
    lower.includes('limit of rs') ||
    lower.includes('daily limit') ||
    lower.includes('otp') ||
    lower.includes('verification code') ||
    lower.includes('pin is used for authorization') ||
    lower.includes('maintenance activity') ||
    lower.includes('technical upgrade') ||
    lower.includes('electoral roll') ||
    lower.includes('ecinet') ||
    lower.includes('exclusive offer') ||
    lower.includes('recharge now') ||
    lower.includes('initiated the request of adding') ||
    lower.includes('request for adding');

  if (isIgnored) return null;

  // Helper: validate parsed rupee amount (must be > 0 and < 10 crore)
  const isValidAmount = (v: number) => !isNaN(v) && v > 0 && v < 10_00_00_000;

  // 1. Action-bound amount (MOST ACCURATE — avoids capturing available balance):
  // "debited with Rs.160.00", "debited with Rs.2.00", "Credited by Rs.15000", "paid Rs.500"
  const actionMatch = message.match(
    /(?:debited|credited|paid|sent|received|spent|withdrawn|deducted)(?:\s+(?:by|for|with|of|to))?\s*(?:rs\.?\s*|inr\s*|\u20b9\s*)?([\d,]+(?:\.\d{1,2})?)(?!\d)/i
  );
  if (actionMatch) {
    const val = parseFloat(actionMatch[1].replace(/,/g, ''));
    if (isValidAmount(val)) return buildResult(message, lower, Math.round(val * 100), smsTimestamp);
  }

  // 2. Rupee sign ₹: "₹160", "₹ 1.00", "₹ 899"
  const rupeeSignMatch = message.match(/₹\s*([\d,]+(?:\.\d{1,2})?)/);
  if (rupeeSignMatch) {
    const val = parseFloat(rupeeSignMatch[1].replace(/,/g, ''));
    if (isValidAmount(val)) return buildResult(message, lower, Math.round(val * 100), smsTimestamp);
  }

  // 3. "Rs.160", "Rs 160", "Rs160", "Rs.160.00", "INR 160" (exclude if preceded by balance/bal/avbl)
  const rsMatch = message.match(/(?<!(?:bal|balance|avbl|available)\s*(?:is\s*)?)(?:rs\.?\s*|inr\s*)([\d,]+(?:\.\d{1,2})?)(?!\d)/i);
  if (rsMatch) {
    const val = parseFloat(rsMatch[1].replace(/,/g, ''));
    if (isValidAmount(val)) return buildResult(message, lower, Math.round(val * 100), smsTimestamp);
  }

  // 4. Trailing: "160/-", "160 rs", "160 inr"
  const trailingMatch = message.match(/([\d,]+(?:\.\d{1,2})?)\s*(?:rs\.?|inr|\/-)(?!\d)/i);
  if (trailingMatch) {
    const val = parseFloat(trailingMatch[1].replace(/,/g, ''));
    if (isValidAmount(val)) return buildResult(message, lower, Math.round(val * 100), smsTimestamp);
  }

  console.log('[Bank SMS Parser] Could not extract amount from:', message.substring(0, 80));
  return null;
}

// ─── Clear dedup cache (call this when user wants a fresh sync) ──────────────────
export async function clearSmsProcessedCache(): Promise<void> {
  const AsyncStorage = require('@react-native-async-storage/async-storage').default;
  await AsyncStorage.removeItem('pfm_processed_sms_ids');
  console.log('[Bank SMS] Dedup cache cleared.');
}

// ─── Shared context for a sync session (avoids repeated API calls) ──────────
interface SmsUploadContext {
  accounts: any[];
  categories: any[];
  headers: Record<string, string>;
}

// ─── Upload parsed transaction to backend ────────────────────────────────────
// Accepts an optional pre-fetched SmsUploadContext to avoid per-SMS API calls.
async function uploadParsedMessage(
  messageText: string,
  ctx: SmsUploadContext,
  smsTimestamp?: number
): Promise<boolean> {
  let parsed: ReturnType<typeof parseBankMessage> = null;
  try {
    parsed = parseBankMessage(messageText, smsTimestamp);
    if (!parsed) return false;
    const p = parsed; // narrowed non-null reference for use below

    const { accounts, categories, headers } = ctx;

    if (accounts.length === 0) {
      console.warn('[Bank SMS] No account available — cannot create transaction.');
      return false;
    }

    const targetAccount = accounts.find(
      (a: any) =>
        (p.accountLast4 && a.last4 === p.accountLast4) ||
        (p.bankName && a.bank_name && a.bank_name.toUpperCase().includes(p.bankName))
    ) || accounts[0];

    let targetCategory: any = null;
    if (p.type === 'income') {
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

    if (!targetCategory) {
      console.warn('[Bank SMS] No category available — please add a category first.');
      return false;
    }

    const note = `Auto-parsed: "${messageText.substring(0, 80)}${messageText.length > 80 ? '...' : ''}"`;
    const txDate = p.transactionDate ?? new Date();
    const txPayload: any = {
      account_id: targetAccount.id,
      category_id: targetCategory.id,
      amount: p.amountPaisa,
      type: p.type,
      merchant_name: p.merchantName,
      transaction_date: txDate.toISOString(),
      source: 'upi_sms',
      note,
    };
    if (p.upiRef) txPayload.upi_ref = p.upiRef;
    console.log('[Bank SMS] Posting:', p.merchantName, '₹' + (p.amountPaisa / 100), p.type);

    const txRes = await api.post('/transactions', txPayload, { headers });
    console.log('[Bank SMS] ✅ Uploaded:', p.merchantName, '₹' + (p.amountPaisa / 100), 'status:', txRes.status);
    return true;
  } catch (err: any) {
    const status = err?.response?.status;
    const data = err?.response?.data;
    // 409 Conflict = duplicate upi_ref already in DB → treat as "already exists", skip silently
    if (status === 409) {
      console.log('[Bank SMS] Already exists (duplicate upi_ref), skipping:', parsed?.merchantName);
      return true; // Return true so dedup key is recorded and not retried
    }
    console.error('[Bank SMS] Upload error:', status, JSON.stringify(data) || err?.message);
    return false;
  }
}

// ─── Backwards-compatible wrapper (used by real-time user consent listener) ──
export async function processAndUploadBankMessage(
  messageText: string,
  token?: string,
  smsTimestamp?: number
): Promise<boolean> {
  try {
    const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
    let accounts: any[] = [];
    let categories: any[] = [];
    try {
      const [accRes, catRes] = await Promise.all([
        api.get('/accounts', { headers }),
        api.get('/categories', { headers }),
      ]);
      accounts = Array.isArray(accRes.data?.data) ? accRes.data.data :
                 Array.isArray(accRes.data) ? accRes.data : [];
      categories = Array.isArray(catRes.data?.data) ? catRes.data.data :
                   Array.isArray(catRes.data) ? catRes.data : [];
    } catch (e: any) {
      console.error('[Bank SMS] Failed to fetch context:', e?.response?.status, e?.message);
      return false;
    }
    return uploadParsedMessage(messageText, { accounts, categories, headers }, smsTimestamp);
  } catch (err: any) {
    console.error('[Bank SMS] processAndUploadBankMessage error:', err?.message);
    return false;
  }
}

// ─── Source 0: Native readInbox via ContentResolver (primary fetch path) ─────
async function readNativeInbox(
  ctx: SmsUploadContext,
  processedIds: string[] = [],
  selectedPeriod?: SyncSmsPeriod,
  minDate?: number,
  maxDate?: number
): Promise<{ found: number; uploaded: number; newProcessedIds: string[] }> {
  if (!SmsStorageModule?.readInbox) {
    console.log('[Bank SMS] SmsStorageModule.readInbox not available (needs EAS APK build).');
    return { found: 0, uploaded: 0, newProcessedIds: processedIds };
  }

  try {
    const startTs = minDate ?? (Date.now() - 30 * 24 * 60 * 60 * 1000);
    const jsonStr: string = await SmsStorageModule.readInbox(startTs, 300);
    const messages: Array<{ id: string; address: string; body: string; date: number }> =
      JSON.parse(jsonStr);

    console.log(`[Bank SMS] Native inbox read: ${messages.length} messages returned.`);

    let found = 0;
    let uploaded = 0;
    const newProcessedIds = [...processedIds];

    for (const msg of messages) {
      // Filter by maxDate if provided
      if (maxDate && msg.date > maxDate) continue;
      if (minDate && msg.date < minDate) continue;

      const body = msg.body || '';
      if (!body) continue;

      // Parse first to get amount/type/date for a content-based dedup key
      const parsed = parseBankMessage(body, msg.date);
      if (!parsed) continue; // not a bank SMS — skip

      // If user specified a selected month/year, only import messages matching that calendar month
      if (selectedPeriod) {
        const txDate = parsed.transactionDate || (msg.date ? new Date(msg.date) : null);
        if (txDate) {
          if (txDate.getMonth() !== selectedPeriod.month || txDate.getFullYear() !== selectedPeriod.year) {
            console.log(`[Bank SMS] Skipping SMS from different month (${txDate.getMonth() + 1}/${txDate.getFullYear()} vs target ${selectedPeriod.month + 1}/${selectedPeriod.year})`);
            continue;
          }
        }
      }

      found++; // Valid bank SMS found in inbox for this month

      // Content-based dedup key: amount + transaction date + type (prevents double-import)
      const dateKey = parsed.transactionDate
        ? parsed.transactionDate.toISOString().substring(0, 10)
        : String(msg.date || msg.id);
      const dedupKey = `${parsed.amountPaisa}_${dateKey}_${parsed.type}`;
      const refKey = parsed.upiRef ? `ref_${parsed.upiRef}` : null;

      if (newProcessedIds.includes(dedupKey) || (refKey && newProcessedIds.includes(refKey))) {
        console.log('[Bank SMS] Skipping duplicate:', dedupKey);
        continue;
      }

      console.log('[Bank SMS] Found new bank SMS:', body.substring(0, 60));
      const ok = await uploadParsedMessage(body, ctx, msg.date);
      if (ok) {
        uploaded++;
        newProcessedIds.push(dedupKey);
        if (refKey) newProcessedIds.push(refKey);
      }
      // 200ms gap between POSTs to avoid throttling
      await new Promise(r => setTimeout(r, 200));
    }

    console.log(`[Bank SMS] ContentResolver scan: ${found} bank SMS found, ${uploaded} uploaded.`);
    return { found, uploaded, newProcessedIds };
  } catch (err) {
    console.error('[Bank SMS] Error reading native inbox:', err);
    return { found: 0, uploaded: 0, newProcessedIds: processedIds };
  }
}

// ─── Source 1: SmsStorageModule pending queue (filled by BroadcastReceiver) ───
async function processPendingNativeSms(
  ctx: SmsUploadContext,
  processedIds: string[] = [],
  selectedPeriod?: SyncSmsPeriod
): Promise<{ uploaded: number; newProcessedIds: string[] }> {
  if (!SmsStorageModule?.getPendingSms) return { uploaded: 0, newProcessedIds: processedIds };
  try {
    const jsonStr: string = await SmsStorageModule.getPendingSms();
    const messages: Array<{ body: string; sender: string; timestamp: number }> = JSON.parse(jsonStr);

    if (!messages || messages.length === 0) return { uploaded: 0, newProcessedIds: processedIds };
    console.log(`[Bank SMS] Processing ${messages.length} pending native SMS...`);

    let uploaded = 0;
    const newProcessedIds = [...processedIds];

    for (const msg of messages) {
      if (!msg.body) continue;
      const parsed = parseBankMessage(msg.body, msg.timestamp);
      if (!parsed) continue;

      if (selectedPeriod) {
        const txDate = parsed.transactionDate || (msg.timestamp ? new Date(msg.timestamp) : null);
        if (txDate) {
          if (txDate.getMonth() !== selectedPeriod.month || txDate.getFullYear() !== selectedPeriod.year) {
            continue;
          }
        }
      }

      const dateKey = parsed.transactionDate
        ? parsed.transactionDate.toISOString().substring(0, 10)
        : String(msg.timestamp);
      const dedupKey = `${parsed.amountPaisa}_${dateKey}_${parsed.type}`;

      if (newProcessedIds.includes(dedupKey)) {
        console.log('[Bank SMS] Skipping duplicate pending SMS:', dedupKey);
        continue;
      }

      const ok = await uploadParsedMessage(msg.body, ctx, msg.timestamp);
      if (ok) {
        uploaded++;
        newProcessedIds.push(dedupKey);
      }
      await new Promise(r => setTimeout(r, 200));
    }

    await SmsStorageModule.clearPendingSms();
    if (uploaded > 0) console.log(`[Bank SMS] Uploaded ${uploaded} transactions from native queue.`);
    return { uploaded, newProcessedIds };
  } catch (err) {
    console.error('[Bank SMS] Error draining native SMS queue:', err);
    return { uploaded: 0, newProcessedIds: processedIds };
  }
}

// ─── Source 2: react-native-get-sms-android inbox reading ────────────────────
export interface SyncSmsPeriod {
  month: number; // 0-indexed (0 = Jan, 11 = Dec)
  year: number;
}

const PROCESSED_MSG_IDS_KEY = 'pfm_processed_sms_ids';
let isScanRunning = false;

export async function syncSmsInbox(
  token?: string,
  selectedPeriod?: SyncSmsPeriod
): Promise<{ found: number; uploaded: number }> {
  if (Platform.OS !== 'android') return { found: 0, uploaded: 0 };
  if (isScanRunning) return { found: 0, uploaded: 0 };

  isScanRunning = true;
  const effectiveToken = token || _currentToken;
  const headers: Record<string, string> = effectiveToken
    ? { Authorization: `Bearer ${effectiveToken}` }
    : {};

  // Compute exact timestamp bounds for selected month
  let minDate: number;
  let maxDate: number;
  if (selectedPeriod) {
    minDate = new Date(selectedPeriod.year, selectedPeriod.month, 1, 0, 0, 0, 0).getTime();
    maxDate = new Date(selectedPeriod.year, selectedPeriod.month + 1, 0, 23, 59, 59, 999).getTime();
    console.log(`[Bank SMS] Syncing inbox strictly for month=${selectedPeriod.month + 1}/${selectedPeriod.year} (from ${new Date(minDate).toISOString()} to ${new Date(maxDate).toISOString()})`);
  } else {
    minDate = Date.now() - 30 * 24 * 60 * 60 * 1000;
    maxDate = Date.now();
  }

  try {
    // ── Fetch accounts & categories ONCE for the entire sync session ────────────
    let accounts: any[] = [];
    let categories: any[] = [];

    const fetchWithRetry = async (url: string, maxAttempts = 3) => {
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          return await api.get(url, { headers });
        } catch (e: any) {
          if (e?.response?.status === 429 && attempt < maxAttempts) {
            console.log(`[Bank SMS] Got 429 on ${url}, waiting ${attempt * 1000}ms before retry ${attempt + 1}...`);
            await new Promise(r => setTimeout(r, attempt * 1000));
            continue;
          }
          throw e;
        }
      }
      throw new Error(`Failed to fetch ${url} after ${maxAttempts} attempts`);
    };

    try {
      const [accRes, catRes] = await Promise.all([
        fetchWithRetry('/accounts'),
        fetchWithRetry('/categories'),
      ]);
      accounts = Array.isArray(accRes.data?.data) ? accRes.data.data
               : Array.isArray(accRes.data) ? accRes.data : [];
      categories = Array.isArray(catRes.data?.data) ? catRes.data.data
                 : Array.isArray(catRes.data) ? catRes.data : [];
      console.log(`[Bank SMS] Session context: ${accounts.length} accounts, ${categories.length} categories`);
    } catch (fetchErr: any) {
      console.error('[Bank SMS] Could not fetch accounts/categories:',
        fetchErr?.response?.status, fetchErr?.message);
      isScanRunning = false;
      return { found: 0, uploaded: 0 };
    }

    // Create fallback account if user has none yet
    if (accounts.length === 0) {
      try {
        const createRes = await api.post('/accounts', {
          account_name: 'Primary Bank Account',
          account_type: 'savings',
          balance: 0,
        }, { headers });
        const created = createRes.data?.data || createRes.data;
        if (created?.id) {
          accounts = [created];
          console.log('[Bank SMS] Created fallback account:', created.id);
        }
      } catch (e: any) {
        console.error('[Bank SMS] Could not create fallback account:', e?.response?.status, e?.message);
      }
    }

    if (accounts.length === 0) {
      console.warn('[Bank SMS] No account available — aborting sync.');
      isScanRunning = false;
      return { found: 0, uploaded: 0 };
    }

    const ctx: SmsUploadContext = { accounts, categories, headers };

    // ── Build active dedup set directly from existing database transactions ─────
    let existingTxs: any[] = [];
    try {
      const txRes = await fetchWithRetry('/transactions?limit=500');
      const txData = txRes.data?.data || txRes.data;
      existingTxs = txData?.items || (Array.isArray(txData) ? txData : []);
    } catch (e: any) {
      console.warn('[Bank SMS] Could not fetch existing transactions for dedup:', e?.message);
    }

    const processedIds: string[] = [];
    for (const tx of existingTxs) {
      if (tx.upi_ref) {
        processedIds.push(`ref_${tx.upi_ref}`);
      }
      if (tx.transaction_date && tx.amount !== undefined) {
        const paisa = Math.round(Number(tx.amount) * 100);
        const dateKey = String(tx.transaction_date).substring(0, 10);
        processedIds.push(`${paisa}_${dateKey}_${tx.type}`);
      }
    }
    console.log(`[Bank SMS] Active DB dedup set built: ${processedIds.length} keys from ${existingTxs.length} existing transactions.`);

    // ── Source 0: Native ContentResolver inbox read (primary) ──────────────────
    const nativeResult = await readNativeInbox(ctx, processedIds, selectedPeriod, minDate, maxDate);

    let totalFound = nativeResult.found;
    let totalUploaded = nativeResult.uploaded;
    let mergedProcessedIds = nativeResult.newProcessedIds;

    // ── Source 1: Drain pending queue from BroadcastReceiver ───────────────────
    const pendingResult = await processPendingNativeSms(ctx, mergedProcessedIds, selectedPeriod);
    totalUploaded += pendingResult.uploaded;
    mergedProcessedIds = pendingResult.newProcessedIds;

    // ── Source 2: react-native-get-sms-android (secondary fallback) ────────────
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
          await new Promise<void>((resolve2) => {
            SmsAndroid.list(
              JSON.stringify({ box: 'inbox', minDate, maxDate, maxCount: 200 }),
              (fail: string) => {
                console.warn('[Bank SMS] Fallback inbox read failed:', fail);
                resolve2();
              },
              async (count: number, smsList: string) => {
                try {
                  const messages: any[] = JSON.parse(smsList);
                  console.log(`[Bank SMS] Fallback scan: ${count} messages`);
                  for (const msg of messages) {
                    if (maxDate && msg.date > maxDate) continue;
                    if (minDate && msg.date < minDate) continue;

                    const body: string = msg.body || '';
                    if (!body) continue;
                    const parsed = parseBankMessage(body, msg.date);
                    if (!parsed) continue;

                    // Strictly check selected month
                    if (selectedPeriod) {
                      const txDate = parsed.transactionDate || (msg.date ? new Date(msg.date) : null);
                      if (txDate) {
                        if (txDate.getMonth() !== selectedPeriod.month || txDate.getFullYear() !== selectedPeriod.year) {
                          continue;
                        }
                      }
                    }

                    const dateKey = parsed.transactionDate
                      ? parsed.transactionDate.toISOString().substring(0, 10)
                      : String(msg.date || msg._id);
                    const dedupKey = `${parsed.amountPaisa}_${dateKey}_${parsed.type}`;
                    if (mergedProcessedIds.includes(dedupKey)) continue;

                    totalFound++;
                    const ok = await uploadParsedMessage(body, ctx, msg.date);
                    if (ok) {
                      totalUploaded++;
                      mergedProcessedIds.push(dedupKey);
                    }
                    await new Promise(r => setTimeout(r, 200));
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


// Track last sync time to enforce a cooldown between syncs
let _lastSyncTime = 0;
const SYNC_COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes minimum between syncs

export async function startAutomaticSmsListener(token?: string): Promise<void> {
  if (Platform.OS !== 'android') return;
  _currentToken = token;

  // Re-register User Consent for real-time incoming SMS (this is lightweight, no API calls)
  registerSmsUserConsent(token);

  // AppState: only sync when foregrounding AND enough time has passed since last sync
  if (appStateSubscription) { appStateSubscription.remove(); appStateSubscription = null; }
  appStateSubscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
    if (nextState === 'active') {
      const now = Date.now();
      if (now - _lastSyncTime > SYNC_COOLDOWN_MS) {
        // Delay by 3s so the UI can finish rendering first
        setTimeout(() => {
          _lastSyncTime = Date.now();
          syncSmsInbox(_currentToken);
        }, 3000);
      }
      registerSmsUserConsent(_currentToken);
    }
  });

  // Poll every 10 minutes (not 30s — that was causing a 429 storm)
  if (inboxPollInterval) { clearInterval(inboxPollInterval); inboxPollInterval = null; }
  inboxPollInterval = setInterval(() => {
    const now = Date.now();
    if (now - _lastSyncTime > SYNC_COOLDOWN_MS) {
      _lastSyncTime = Date.now();
      syncSmsInbox(_currentToken);
    }
  }, 10 * 60 * 1000);

  // Delay the initial startup sync by 8 seconds so the UI loads first
  // (TransactionViewModel, BalanceCard, etc. all hit /transactions /accounts /categories on mount)
  setTimeout(() => {
    _lastSyncTime = Date.now();
    syncSmsInbox(_currentToken);
  }, 8000);

  isListening = true;
  console.log('[Bank SMS] Listener active: NativeReceiver + UserConsent + AppState + 10min interval. Initial sync in 8s.');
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
