import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useAuthStore } from '@/store/auth';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const OTP_LENGTH = 6;

export default function AuthScreen() {
  const {
    sendOtp,
    verifyOtp,
    setPin,
    loginWithPin,
    error,
    clearError,
    setError,
    savedIdentifier,
    initialStep,
    pinLoginAllowed,
  } = useAuthStore();
  const [loading, setLoading] = useState(false);

  // Flow State
  const [step, setStep] = useState<'identify' | 'otp' | 'pin-login' | 'set-pin'>(initialStep);
  const [identifier, setIdentifier] = useState(savedIdentifier);
  const [otpIdentifier, setOtpIdentifier] = useState(savedIdentifier);
  const [otp, setOtp] = useState('');
  const [pin, setPinState] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const isVerifyingOtpRef = useRef(false);

  // Resend Timer State
  const [resendTimer, setResendTimer] = useState(30);

  // Focus tracking for premium Notion style outline
  const [isFocused, setIsFocused] = useState(false);

  // Lockout State
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [blockedUntil, setBlockedUntil] = useState<number | null>(null);
  const [blockRemainingSeconds, setBlockRemainingSeconds] = useState(0);

  // Sync state if session check finishes asynchronously
  useEffect(() => {
    if (initialStep) {
      setStep(initialStep);
    }
    if (savedIdentifier) {
      setIdentifier(savedIdentifier);
      setOtpIdentifier(savedIdentifier);
    }
  }, [initialStep, savedIdentifier]);

  // Load lockout details when step changes to pin-login
  useEffect(() => {
    const loadLockout = async () => {
      try {
        const attemptsStr = await AsyncStorage.getItem('pin_failed_attempts');
        const blockedUntilStr = await AsyncStorage.getItem('pin_blocked_until');
        
        if (attemptsStr) {
          setFailedAttempts(parseInt(attemptsStr, 10));
        }
        
        if (blockedUntilStr) {
          const until = parseInt(blockedUntilStr, 10);
          if (Date.now() < until) {
            setBlockedUntil(until);
            setBlockRemainingSeconds(Math.ceil((until - Date.now()) / 1000));
          } else {
            // Expired block, clean up
            await AsyncStorage.multiRemove(['pin_failed_attempts', 'pin_blocked_until']);
            setFailedAttempts(0);
            setBlockedUntil(null);
            setBlockRemainingSeconds(0);
          }
        }
      } catch (err) {
        console.error('Failed to load lockout info', err);
      }
    };
    if (step === 'pin-login') {
      loadLockout();
    }
  }, [step]);

  // Lockout countdown timer
  useEffect(() => {
    let interval: any;
    if (blockedUntil && blockRemainingSeconds > 0) {
      const minutes = Math.floor(blockRemainingSeconds / 60);
      const seconds = blockRemainingSeconds % 60;
      setError(`Too many attempts. Try again in ${minutes}m ${seconds}s.`);
      
      interval = setInterval(() => {
        const diff = blockedUntil - Date.now();
        if (diff > 0) {
          const rem = Math.ceil(diff / 1000);
          setBlockRemainingSeconds(rem);
          const mins = Math.floor(rem / 60);
          const secs = rem % 60;
          setError(`Too many attempts. Try again in ${mins}m ${secs}s.`);
        } else {
          // Block expired, reset state
          AsyncStorage.multiRemove(['pin_failed_attempts', 'pin_blocked_until']).catch(err => {
            console.error('Failed to clear AsyncStorage lockout', err);
          });
          setFailedAttempts(0);
          setBlockedUntil(null);
          setBlockRemainingSeconds(0);
          clearError();
        }
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [blockedUntil, blockRemainingSeconds]);

  // Countdown timer for Resend OTP
  useEffect(() => {
    let interval: any;
    if (step === 'otp' && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [step, resendTimer]);

  const handleBack = () => {
    clearError();
    if (step === 'otp') {
      setStep('identify');
      setOtp('');
    } else if (step === 'set-pin') {
      setStep('otp');
      setPinState('');
    } else if (step === 'pin-login') {
      setStep('identify');
      setPinState('');
    }
  };

  const handleIdentify = async () => {
    const input = identifier.trim();
    if (!input) {
      setError('Email address is required.');
      return;
    }

    setLoading(true);
    clearError();

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(input)) {
      setError('Try again with a valid email.');
      setLoading(false);
      return;
    }

    const targetIdentifier = input.toLowerCase();

    // Keep the normalized target in state so resend/verify uses the exact same identifier.
    setIdentifier(targetIdentifier);
    setOtpIdentifier(targetIdentifier);

    const result = await sendOtp(targetIdentifier, 'auth');
    setLoading(false);

    if (result.success) {
      setResendTimer(30); // Initialize timer
      setOtp('');
      setStep('otp');
    }
  };

  const handleResendOtp = async () => {
    setLoading(true);
    clearError();
    const result = await sendOtp((otpIdentifier || identifier).trim(), 'auth');
    setLoading(false);
    if (result.success) {
      setResendTimer(30); // Reset timer
      setOtp('');
    }
  };

  // Auto-verify OTP when required digits are entered
  const handleOtpChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, OTP_LENGTH);
    setOtp(cleaned);
    if (cleaned.length === OTP_LENGTH) {
      autoVerifyOtp(cleaned);
    }
  };

  const autoVerifyOtp = async (code: string) => {
    if (isVerifyingOtpRef.current || loading || code.length !== OTP_LENGTH) return;

    isVerifyingOtpRef.current = true;
    setLoading(true);
    clearError();

    const result = await verifyOtp((otpIdentifier || identifier).trim(), code, 'auth');
    setLoading(false);
    isVerifyingOtpRef.current = false;

    if (result && result.otp_token) {
      setOtpToken(result.otp_token);
      if (result.user_exists && result.has_pin) {
        setStep('pin-login');
      } else {
        setStep('set-pin');
      }
      setPinState(''); // clear PIN input for next step
    }
  };

  // Auto-submit PIN setup when 6th digit is typed
  const handleSetPinChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    setPinState(cleaned);
    if (cleaned.length === 6) {
      autoSetPin(cleaned);
    }
  };

  const autoSetPin = async (pinCode: string) => {
    setLoading(true);
    clearError();

    const success = await setPin(otpToken, pinCode);
    setLoading(false);
    if (!success) {
      setPinState(''); // Clear input on error so they can retry
    }
  };

  // Auto-submit PIN login when 6th digit is typed
  const handlePinLoginChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    setPinState(cleaned);
    if (cleaned.length === 6) {
      autoLoginWithPin(cleaned);
    }
  };

  const autoLoginWithPin = async (pinCode: string) => {
    if (blockedUntil && Date.now() < blockedUntil) {
      const minutes = Math.floor(blockRemainingSeconds / 60);
      const seconds = blockRemainingSeconds % 60;
      setError(`Too many attempts. Try again in ${minutes}m ${seconds}s.`);
      setPinState('');
      return;
    }

    setLoading(true);
    clearError();

    const success = await loginWithPin(identifier.trim(), pinCode);
    setLoading(false);
    
    if (success) {
      // Clear lockout state on successful login
      await AsyncStorage.multiRemove(['pin_failed_attempts', 'pin_blocked_until']).catch(() => {});
      setFailedAttempts(0);
      setBlockedUntil(null);
      setBlockRemainingSeconds(0);
    } else {
      setPinState(''); // Clear input on error so they can retry
      const newAttempts = failedAttempts + 1;
      setFailedAttempts(newAttempts);
      await AsyncStorage.setItem('pin_failed_attempts', String(newAttempts));
      
      if (newAttempts >= 6) {
        const until = Date.now() + 10 * 60 * 1000; // 10 minutes lockout
        setBlockedUntil(until);
        setBlockRemainingSeconds(600);
        await AsyncStorage.setItem('pin_blocked_until', String(until));
        setError('Too many wrong PIN entries. Blocked for 10 minutes.');
      } else {
        setError(`Incorrect PIN. ${6 - newAttempts} attempts remaining.`);
      }
    }
  };

  const handleForgotPin = async () => {
    setLoading(true);
    clearError();
    const result = await sendOtp(identifier.trim(), 'change_pin');
    setLoading(false);

    if (result.success) {
      setOtpIdentifier(identifier.trim());
      if (result.otp) {
        setOtp(result.otp);
        Alert.alert('OTP Sent (Dev Mode)', `Your OTP code is: ${result.otp}`, [
          {
            text: 'Continue',
            onPress: () => {
              setStep('otp');
              setResendTimer(30);
            },
          },
        ]);
      } else {
        Alert.alert('OTP Sent', `A 6-digit verification code has been sent to reset your PIN.`, [
          {
            text: 'Continue',
            onPress: () => {
              setStep('otp');
              setResendTimer(30);
            }
          },
        ]);
      }
    }
  };

  const renderError = () => {
    if (!error) return null;
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.innerContainer}
      >
        {/* Back Button Header (Top Left Icon) */}
        {step !== 'identify' && (
          <View style={styles.backHeader}>
            <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7}>
              <Ionicons name="arrow-back" size={24} color="#000000" />
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.layoutContainer}>
          {/* Top Section - Form Fields & Titles */}
          <View style={styles.topContent}>
            {step === 'identify' && (
              <>
                {/* Header */}
                <View style={styles.headerContainer}>
                  <Text style={styles.title}>Think it. Make it.</Text>
                  <Text style={styles.subtitle}>Log in to your PFM account</Text>
                </View>

                {/* OAuth Buttons */}
                <View style={styles.oauthContainer}>
                  <TouchableOpacity style={styles.oauthButton} activeOpacity={0.8}>
                    <Image
                      source={{ uri: 'https://developers.google.com/static/identity/images/g-logo.png' }}
                      style={styles.googleIcon}
                    />
                    <Text style={styles.oauthText}>Continue with Google</Text>
                  </TouchableOpacity>
                </View>

                {/* Divider */}
                <View style={styles.dividerRow}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>or</Text>
                  <View style={styles.dividerLine} />
                </View>

                {/* Form Input */}
                <View style={styles.inputContainer}>
                  <Text style={[styles.inputLabel, error && { color: '#DC2626' }]}>Email address</Text>
                  <TextInput
                    style={[
                      styles.input,
                      isFocused && styles.inputFocused,
                      error && styles.inputError,
                    ]}
                    placeholder="Enter your email address"
                    placeholderTextColor="#8A8F98"
                    value={identifier}
                    onChangeText={(text) => {
                      setIdentifier(text);
                      clearError();
                    }}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                  />
                  {error ? (
                    <View style={styles.inlineErrorContainer}>
                      <Ionicons name="alert-circle" size={14} color="#DC2626" />
                      <Text style={styles.inlineErrorText}>{error}</Text>
                    </View>
                  ) : (
                    <Text style={styles.helperText}>
                      Use your email address to receive a secure 6-digit OTP.
                    </Text>
                  )}
                </View>
              </>
            )}

                {step === 'otp' && (
              <>
                {/* Header */}
                <View style={styles.headerContainer}>
                  <Text style={styles.title}>Check your device</Text>
                  <Text style={styles.subtitle}>Enter the 6-digit code sent to {identifier}</Text>
                </View>

                <View style={styles.inputContainer}>
                  <Text style={[styles.inputLabel, error && { color: '#DC2626' }]}>6-Digit OTP Code</Text>
                  <TextInput
                    style={[
                      styles.input,
                      isFocused && styles.inputFocused,
                      error && styles.inputError,
                    ]}
                    placeholder="000000"
                    placeholderTextColor="#8A8F98"
                    value={otp}
                    onChangeText={handleOtpChange}
                    keyboardType="number-pad"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    textContentType="oneTimeCode"
                    maxLength={OTP_LENGTH}
                    autoFocus
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                  />
                  {error && (
                    <View style={styles.inlineErrorContainer}>
                      <Ionicons name="alert-circle" size={14} color="#DC2626" />
                      <Text style={styles.inlineErrorText}>{error}</Text>
                    </View>
                  )}
                </View>
                {loading && <ActivityIndicator color="#1A73E8" style={{ marginTop: Spacing.two }} />}
              </>
            )}

            {step === 'set-pin' && (
              <>
                {/* Header */}
                <View style={styles.headerContainer}>
                  <Text style={styles.title}>Secure account</Text>
                  <Text style={styles.subtitle}>Set a 6-digit PIN to secure your access</Text>
                </View>

                <View style={styles.inputContainer}>
                  <Text style={[styles.inputLabel, error && { color: '#DC2626' }]}>Choose 6-Digit PIN</Text>
                  <TextInput
                    style={[
                      styles.input,
                      isFocused && styles.inputFocused,
                      error && styles.inputError,
                    ]}
                    placeholder="••••••"
                    placeholderTextColor="#8A8F98"
                    value={pin}
                    onChangeText={handleSetPinChange}
                    keyboardType="number-pad"
                    maxLength={6}
                    secureTextEntry
                    autoFocus
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                  />
                  {error && (
                    <View style={styles.inlineErrorContainer}>
                      <Ionicons name="alert-circle" size={14} color="#DC2626" />
                      <Text style={styles.inlineErrorText}>{error}</Text>
                    </View>
                  )}
                </View>
                {loading && <ActivityIndicator color="#1A73E8" style={{ marginTop: Spacing.two }} />}
              </>
            )}

            {step === 'pin-login' && (
              <>
                {/* Header */}
                <View style={styles.headerContainer}>
                  <Text style={styles.title}>Enter PIN</Text>
                  <Text style={styles.subtitle}>Enter your 6-digit PIN to access your account</Text>
                </View>

                <View style={styles.inputContainer}>
                  <Text style={[styles.inputLabel, error && { color: '#DC2626' }]}>Security PIN</Text>
                  <TextInput
                    style={[
                      styles.input,
                      isFocused && styles.inputFocused,
                      error && styles.inputError,
                    ]}
                    editable={!blockedUntil || Date.now() >= blockedUntil}
                    placeholder="••••••"
                    placeholderTextColor="#8A8F98"
                    value={pin}
                    onChangeText={handlePinLoginChange}
                    keyboardType="number-pad"
                    maxLength={6}
                    secureTextEntry
                    autoFocus
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                  />
                  {error && (
                    <View style={styles.inlineErrorContainer}>
                      <Ionicons name="alert-circle" size={14} color="#DC2626" />
                      <Text style={styles.inlineErrorText}>{error}</Text>
                    </View>
                  )}
                </View>
                {loading && <ActivityIndicator color="#1A73E8" style={{ marginTop: Spacing.two }} />}
              </>
            )}
          </View>

          {/* Bottom Section - Primary Buttons & Redirection Links */}
          <View style={styles.bottomContent}>
            {step === 'identify' && (
              <>
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={handleIdentify}
                  disabled={loading}
                  activeOpacity={0.9}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.primaryButtonText}>Continue</Text>
                  )}
                </TouchableOpacity>

                {pinLoginAllowed && identifier.trim().length > 0 && (
                  <TouchableOpacity
                    style={styles.textLink}
                    onPress={() => {
                      clearError();
                      setStep('pin-login');
                    }}
                  >
                    <Text style={styles.textLinkText}>Log in with PIN instead</Text>
                  </TouchableOpacity>
                )}
              </>
            )}

            {step === 'otp' && (
              <View style={styles.otpBottomContainer}>
                <TouchableOpacity
                  style={[styles.primaryButton, { marginBottom: Spacing.two }]}
                  onPress={() => autoVerifyOtp(otp)}
                  disabled={loading || otp.length !== OTP_LENGTH}
                  activeOpacity={0.9}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.primaryButtonText}>Verify Code</Text>
                  )}
                </TouchableOpacity>

                {resendTimer > 0 ? (
                  <View style={styles.textLink}>
                    <Text style={styles.resendTimerText}>Resend OTP in {resendTimer}s</Text>
                  </View>
                ) : (
                  <TouchableOpacity style={styles.textLink} onPress={handleResendOtp} disabled={loading} activeOpacity={0.7}>
                    <Text style={styles.resendLinkText}>Resend OTP</Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={styles.textLink}
                  onPress={() => {
                    clearError();
                    setStep('identify');
                    setOtpIdentifier('');
                  }}
                >
                  <Text style={styles.textLinkText}>Change email</Text>
                </TouchableOpacity>
              </View>
            )}

            {step === 'pin-login' && (
              <TouchableOpacity
                style={styles.textLink}
                onPress={handleForgotPin}
                disabled={loading}
              >
                <Text style={styles.textLinkText}>Forgot PIN? Log in with OTP instead</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background, // #F9F9FB
  },
  innerContainer: {
    flex: 1,
  },
  backHeader: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.one,
    backgroundColor: Colors.dark.background,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  layoutContainer: {
    flex: 1,
    justifyContent: 'space-between', // Pushes topContent to top and bottomContent to bottom
    paddingHorizontal: 0, // Zero side margins so buttons can stretch full-width
    paddingTop: Spacing.one,
    paddingBottom: 0, // Flush against bottom/keyboard
    backgroundColor: Colors.dark.background,
  },
  topContent: {
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: Spacing.four, // Keep side padding for input forms
  },
  bottomContent: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: Spacing.four, // Margins left and right to align with topContent
    paddingBottom: Spacing.four, // Margin at the bottom
    paddingTop: Spacing.two, // Spacing above buttons
  },
  headerContainer: {
    marginTop: Spacing.four, // Spacing above titles
    marginBottom: Spacing.five, // Spacing below titles
  },
  title: {
    fontFamily: Fonts.sansBold,
    fontSize: 26,
    color: '#000000',
    marginBottom: Spacing.one,
  },
  subtitle: {
    fontFamily: Fonts.sans,
    fontSize: 15,
    color: '#6B7280',
  },
  oauthContainer: {
    gap: Spacing.two,
    marginBottom: Spacing.four,
  },
  oauthButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 4,
    height: 46,
    width: '100%',
  },
  googleIcon: {
    width: 18,
    height: 18,
    marginRight: Spacing.two,
  },
  oauthText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 14,
    color: '#000000',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.four,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  dividerText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: '#8A8F98',
    marginHorizontal: Spacing.two,
  },
  inputContainer: {
    gap: Spacing.one,
    marginBottom: Spacing.three,
  },
  inputLabel: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 12,
    color: '#8A8F98',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 4,
    height: 46,
    paddingHorizontal: Spacing.three,
    fontFamily: Fonts.sans,
    fontSize: 15,
    color: '#000000',
  },
  inputFocused: {
    borderColor: '#1A73E8',
    borderWidth: 1.5,
  },
  helperText: {
    fontFamily: Fonts.sans,
    fontSize: 11,
    color: '#8A8F98',
    marginTop: 2,
  },
  primaryButton: {
    backgroundColor: '#1A73E8',
    borderRadius: 4, // Clean rounded border
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  primaryButtonText: {
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  textLink: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.two,
    width: '100%',
  },
  textLinkText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    color: '#1A73E8',
  },
  errorContainer: {
    backgroundColor: 'rgba(239, 68, 68, 0.05)',
    padding: Spacing.three,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.15)',
    marginBottom: Spacing.three,
  },
  errorText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    color: '#EF4444',
    textAlign: 'center',
  },
  inputError: {
    borderColor: '#DC2626',
    borderWidth: 1.5,
    backgroundColor: '#FFF5F5',
  },
  inlineErrorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  inlineErrorText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11,
    color: '#DC2626',
  },
  resendTimerText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    color: '#8A8F98',
    textAlign: 'center',
  },
  resendLinkText: {
    fontFamily: Fonts.sansBold,
    fontSize: 13,
    color: '#1A73E8',
    textAlign: 'center',
  },
  otpBottomContainer: {
    alignItems: 'center',
    width: '100%',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.three,
    paddingBottom: Platform.OS === 'ios' ? Spacing.five : Spacing.four,
    alignItems: 'center',
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    marginBottom: Spacing.four,
  },
  modalIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(26, 115, 232, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.three,
  },
  modalTitle: {
    fontFamily: Fonts.sansBold,
    fontSize: 18,
    color: '#000000',
    marginBottom: Spacing.two,
    textAlign: 'center',
  },
  modalDescription: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing.five,
  },
  modalButtonsContainer: {
    width: '100%',
    gap: Spacing.two,
  },
  modalPrimaryButton: {
    backgroundColor: '#1A73E8',
    height: 48,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  modalPrimaryButtonText: {
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  modalSecondaryButton: {
    backgroundColor: '#F3F4F6',
    height: 48,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  modalSecondaryButtonText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 15,
    color: '#4B5563',
  },
});
