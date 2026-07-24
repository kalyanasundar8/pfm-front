import { api } from "@/utils/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  currency?: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isChecking: boolean;
  error: string | null;
  savedIdentifier: string;
  initialStep: "identify" | "otp" | "pin-login" | "set-pin";
  pinLoginAllowed: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (userData: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    currency?: string;
  }) => Promise<boolean>;
  logout: () => Promise<void>;
  checkSession: () => Promise<void>;
  loginDemoUser: () => Promise<void>;
  clearError: () => void;
  setError: (msg: string | null) => void;
  sendOtp: (
    identifier: string,
    purpose?: string,
  ) => Promise<{ success: boolean; otp?: string }>;
  verifyOtp: (
    identifier: string,
    otp: string,
    purpose?: string,
  ) => Promise<{ otp_token: string | null; user_exists: boolean; has_pin: boolean } | null>;
  setPin: (otpToken: string, pin: string) => Promise<boolean>;
  loginWithPin: (identifier: string, pin: string) => Promise<boolean>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null,
  user: null,
  isAuthenticated: false,
  isChecking: true,
  error: null,
  savedIdentifier: "",
  initialStep: "identify",
  pinLoginAllowed: false,

  clearError: () => set({ error: null }),
  setError: (msg) => set({ error: msg }),

  checkSession: async () => {
    set({ isChecking: true });
    try {
      const token = await AsyncStorage.getItem("auth_token");
      const identifier = await AsyncStorage.getItem("user_identifier");
      const lastLoginStr = await AsyncStorage.getItem("last_login_time");

      if (token && identifier && lastLoginStr) {
        const lastLogin = parseInt(lastLoginStr, 10);
        const fiveMinutes = 5 * 60 * 1000; // 5 minutes for testing purpose
        const now = Date.now();

        if (now - lastLogin < fiveMinutes) {
          // Session is valid, require PIN entry on reopening (automatically show PIN screen)
          try {
            const response = await api.get("/users/me", {
              headers: { Authorization: `Bearer ${token}` },
            });
            const userPayload = response.data?.data || response.data;
            set({
              token,
              user: userPayload,
              savedIdentifier: identifier,
              initialStep: "pin-login", // Automatically open PIN screen
              pinLoginAllowed: true,
              isAuthenticated: false, // Force them to enter PIN
              isChecking: false,
            });
            return;
          } catch (profileErr) {
            console.warn("Token validation failed, force re-auth", profileErr);
          }
        } else {
          console.log("Session expired (> 5 min), requiring OTP");
        }
      }
    } catch (e) {
      console.warn("Session check failed", e);
    }
    // Clean up expired token, keep identifier so we can pre-fill
    await AsyncStorage.removeItem("auth_token");
    const savedId = (await AsyncStorage.getItem("user_identifier")) || "";
    set({
      token: null,
      user: null,
      isAuthenticated: false,
      isChecking: false,
      savedIdentifier: savedId,
      initialStep: "identify",
      pinLoginAllowed: false,
    });
  },

  login: async (email, password) => {
    set({ error: null });
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const response = await api.post("/auth/login", {
        email: normalizedEmail,
        password,
      });
      console.log("[API Login Response]", response.data);
      const payload = response.data?.data || response.data;
      const { user, tokens } = payload || {};
      const access_token = tokens?.access_token;
      if (!access_token) {
        throw new Error("No access token received from server");
      }
      await AsyncStorage.setItem("auth_token", access_token);
      await AsyncStorage.setItem("user_identifier", normalizedEmail);
      await AsyncStorage.setItem("last_login_time", Date.now().toString());
      set({ token: access_token, user, isAuthenticated: true });
      return true;
    } catch (err: any) {
      console.error("[API Login Error]", {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
      });
      const errMsg =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        "Login failed";
      set({
        error: typeof errMsg === "string" ? errMsg : JSON.stringify(errMsg),
      });
      return false;
    }
  },

  register: async (userData) => {
    set({ error: null });
    try {
      await api.post("/auth/register", userData);
      return true;
    } catch (err: any) {
      console.error("[API Register Error]", {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
      });
      const errMsg =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        "Registration failed";
      set({
        error: typeof errMsg === "string" ? errMsg : JSON.stringify(errMsg),
      });
      return false;
    }
  },

  logout: async () => {
    await AsyncStorage.multiRemove([
      "auth_token",
      "user_identifier",
      "last_login_time",
    ]);
    set({
      token: null,
      user: null,
      isAuthenticated: false,
      savedIdentifier: "",
      initialStep: "identify",
      pinLoginAllowed: false,
    });
  },

  loginDemoUser: async () => {
    set({ isChecking: true, error: null });
    const demoEmail = "demo.user@gmail.com";
    const demoPassword = "Password123!";
    const demoName = "Demo User";

    try {
      // 1. Try to login
      let success = await get().login(demoEmail, demoPassword);

      // 2. If login fails (user does not exist), register
      if (!success) {
        success = await get().register({
          name: demoName,
          email: demoEmail,
          password: demoPassword,
          phone: "+919876543210",
          currency: "INR",
        });
      }

      if (success) {
        // 3. Seed accounts, categories, and transactions if empty
        const token = get().token;
        const headers = { Authorization: `Bearer ${token}` };

        // Check if accounts exist
        const accountsRes = await api.get("/accounts", { headers });
        const accountsData = accountsRes.data?.data || accountsRes.data;
        let accounts = Array.isArray(accountsData) ? accountsData : [];

        // If no accounts exist, seed accounts and categories
        if (accounts.length === 0) {
          // Seed accounts
          const hdfcRes = await api.post(
            "/accounts",
            {
              account_name: "HDFC Salary",
              account_type: "checking",
              bank_name: "HDFC Bank",
              last4: "1234",
              balance: 20000000, // ₹2,00,000.00 (in paisa)
            },
            { headers },
          );

          const sbiRes = await api.post(
            "/accounts",
            {
              account_name: "SBI Savings",
              account_type: "savings",
              bank_name: "State Bank of India",
              last4: "5678",
              balance: 3000000, // ₹30,000.00 (in paisa)
            },
            { headers },
          );

          const hdfc = hdfcRes.data?.data || hdfcRes.data;
          const sbi = sbiRes.data?.data || sbiRes.data;

          // Fetch categories
          const categoriesRes = await api.get("/categories", { headers });
          const categoriesData = categoriesRes.data?.data || categoriesRes.data;
          let categories = Array.isArray(categoriesData) ? categoriesData : [];

          // Seed default categories if needed (categories are seeded defaults in backend, let's find or create custom)
          let salaryCat = categories.find(
            (c: any) => c.name.toLowerCase() === "salary",
          );
          let rechargeCat = categories.find(
            (c: any) =>
              c.name.toLowerCase() === "recharge" ||
              c.name.toLowerCase() === "bills" ||
              c.name.toLowerCase() === "utilities",
          );

          if (!rechargeCat) {
            // Create "Recharge" category
            const rcRes = await api.post(
              "/categories",
              { name: "Recharge" },
              { headers },
            );
            rechargeCat = rcRes.data?.data || rcRes.data;
          }
          if (!salaryCat) {
            // Create "Salary" category
            const salRes = await api.post(
              "/categories",
              { name: "Salary" },
              { headers },
            );
            salaryCat = salRes.data?.data || salRes.data;
          }

          // Fetch transactions to see if empty
          const txRes = await api.get("/transactions", { headers });
          const txData = txRes.data?.data || txRes.data;
          const transactionsList = txData?.items || txData || [];
          if (transactionsList.length === 0) {
            // Seed transactions
            // Transaction 1: Salary (Income, ₹30,000)
            await api.post(
              "/transactions",
              {
                account_id: hdfc.id,
                category_id: salaryCat.id,
                amount: 3000000, // ₹30,000.00 in paisa
                type: "income",
                merchant_name: "Jan month salary",
                transaction_date: new Date().toISOString(),
                note: "Monthly salary credit",
              },
              { headers },
            );

            // Transaction 2: Recharge (Expense, ₹350)
            await api.post(
              "/transactions",
              {
                account_id: sbi.id,
                category_id: rechargeCat.id,
                amount: 35000, // ₹350.00 in paisa
                type: "expense",
                merchant_name: "Mobile recharge",
                transaction_date: new Date().toISOString(),
                note: "Jio prepaid plan",
              },
              { headers },
            );

            // Transaction 3: Another Recharge (Expense, ₹350)
            await api.post(
              "/transactions",
              {
                account_id: sbi.id,
                category_id: rechargeCat.id,
                amount: 35000, // ₹350.00 in paisa
                type: "expense",
                merchant_name: "Mobile recharge",
                transaction_date: new Date().toISOString(),
                note: "SBI mobile top-up",
              },
              { headers },
            );
          }
        }
      }
    } catch (err: any) {
      console.error("Demo login or seeding failed", err);
      set({ error: "Failed to initialize demo account" });
    } finally {
      set({ isChecking: false });
    }
  },

  sendOtp: async (identifier: string, purpose = "auth") => {
    set({ error: null });
    try {
      const email = identifier.trim().toLowerCase();
      const payload = { email };
      console.log("[API Send OTP Request Payload]", { ...payload, purpose });
      const response = await api.post("/auth/send-otp", {
        ...payload,
        purpose,
      });
      console.log("[API Send OTP Success Response]", response.data);
      const data = response.data?.data || response.data;
      return { success: true, otp: data?.otp };
    } catch (err: any) {
      console.error("[API Send OTP Error details]", {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
      });
      const errMsg =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        "Failed to send OTP";
      set({
        error: typeof errMsg === "string" ? errMsg : JSON.stringify(errMsg),
      });
      return { success: false };
    }
  },

  verifyOtp: async (identifier: string, otp: string, purpose = "auth") => {
    set({ error: null });
    try {
      const payload = { email: identifier.trim().toLowerCase() };
      const response = await api.post("/auth/verify-otp", {
        ...payload,
        otp,
        purpose,
      });
      const data = response.data?.data || response.data;
      return {
        otp_token: data?.otp_token || null,
        user_exists: !!data?.user_exists,
        has_pin: !!data?.has_pin,
      };
    } catch (err: any) {
      console.error("[API Verify OTP Error]", {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
      });
      const rawErrMsg =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        "Invalid or expired OTP";

      const normalizedErrMsg = Array.isArray(rawErrMsg)
        ? rawErrMsg.join(", ")
        : String(rawErrMsg);
      const isBackendOtpLengthMismatch = /6-digit/i.test(normalizedErrMsg);
      set({
        error: isBackendOtpLengthMismatch
          ? "Server is still validating a 4-digit OTP. Please update the backend to generate and verify 6-digit OTP codes."
          : normalizedErrMsg,
      });
      return null;
    }
  },

  setPin: async (otpToken: string, pin: string) => {
    set({ error: null });
    try {
      const response = await api.post("/auth/set-pin", {
        otp_token: otpToken,
        pin,
      });
      const data = response.data?.data || response.data;
      const { user, tokens } = data || {};
      const access_token = tokens?.access_token;
      if (!access_token) {
        throw new Error("No access token received from server");
      }
      const identifier = user?.email || user?.phone || "";
      const normalizedIdentifier = identifier.trim().toLowerCase();
      await AsyncStorage.setItem("auth_token", access_token);
      await AsyncStorage.setItem("user_identifier", normalizedIdentifier);
      await AsyncStorage.setItem("last_login_time", Date.now().toString());
      set({
        token: access_token,
        user,
        isAuthenticated: true,
        savedIdentifier: normalizedIdentifier,
        pinLoginAllowed: true,
      });
      return true;
    } catch (err: any) {
      console.error("[API Set PIN Error]", {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
      });
      const errMsg =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        "Failed to set PIN";
      set({
        error: typeof errMsg === "string" ? errMsg : JSON.stringify(errMsg),
      });
      return false;
    }
  },

  loginWithPin: async (identifier: string, pin: string) => {
    set({ error: null });
    try {
      const normalizedIdentifier = identifier.trim().toLowerCase();
      const payload = { email: normalizedIdentifier };
      const response = await api.post("/auth/login-with-pin", {
        ...payload,
        pin,
      });
      const data = response.data?.data || response.data;
      const { user, tokens } = data || {};
      const access_token = tokens?.access_token;
      if (!access_token) {
        throw new Error("No access token received from server");
      }
      await AsyncStorage.setItem("auth_token", access_token);
      await AsyncStorage.setItem("user_identifier", normalizedIdentifier);
      await AsyncStorage.setItem("last_login_time", Date.now().toString());
      set({
        token: access_token,
        user,
        isAuthenticated: true,
        savedIdentifier: normalizedIdentifier,
        pinLoginAllowed: true,
      });
      return true;
    } catch (err: any) {
      console.error("[API Login with PIN Error]", {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
      });
      const errMsg =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        "Failed to login with PIN";
      set({
        error: typeof errMsg === "string" ? errMsg : JSON.stringify(errMsg),
      });
      return false;
    }
  },
}));
