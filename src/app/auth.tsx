import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
  StatusBar,
  Modal,
} from 'react-native';
import { useAuthStore } from '@/store/auth';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AuthScreen() {
  const {
    sendOtp,
    verifyOtp,
    setPin,
    loginWithPin,
    error,
    clearError,
    savedIdentifier,
    initialStep,
    pinLoginAllowed,
  } = useAuthStore();
  const [loading, setLoading] = useState(false);

  // Flow State
  const [step, setStep] = useState<'identify' | 'otp' | 'pin-login' | 'set-pin'>(initialStep);
  const [identifier, setIdentifier] = useState(savedIdentifier);
  const [otp, setOtp] = useState('');
  const [pin, setPinState] = useState('');
  const [otpToken, setOtpToken] = useState('');

  // Resend Timer State
  const [resendTimer, setResendTimer] = useState(30);

  // SMS Auto-Verify Simulation Bottom Sheet
  const [showSmsModal, setShowSmsModal] = useState(false);
  const [smsAllowed, setSmsAllowed] = useState<boolean | null>(null);

  // Focus tracking for premium Notion style outline
  const [isFocused, setIsFocused] = useState(false);

  // Sync state if session check finishes asynchronously
  useEffect(() => {
    if (initialStep) {
      setStep(initialStep);
    }
    if (savedIdentifier) {
      setIdentifier(savedIdentifier);
    }
  }, [initialStep, savedIdentifier]);

  // Trigger SMS authorization bottom sheet when entering OTP step
  useEffect(() => {
    if (step === 'otp' && smsAllowed === null) {
      setShowSmsModal(true);
    }
  }, [step, smsAllowed]);

  // Countdown timer for Resend OTP
  useEffect(() => {
    let interval: NodeJS.Timeout;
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
      setSmsAllowed(null);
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
      Alert.alert('Required Field', 'Please enter your email or mobile number.');
      return;
    }

    setLoading(true);
    clearError();

    // Basic format validations
    const isEmail = input.includes('@');
    if (isEmail) {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(input)) {
        Alert.alert('Invalid Email', 'Please enter a valid email address.');
        setLoading(false);
        return;
      }
    } else {
      const phoneRegex = /^\+?[1-9]\d{1,14}$/;
      const cleanedPhone = input.replace(/[\s-]/g, '');
      if (!phoneRegex.test(cleanedPhone)) {
        Alert.alert(
          'Invalid Number',
          'Please enter a valid mobile number with country code (e.g. +919876543210).'
        );
        setLoading(false);
        return;
      }
    }

    const result = await sendOtp(input, 'auth');
    setLoading(false);

    if (result.success) {
      setResendTimer(30); // Initialize timer
      setSmsAllowed(null); // Reset authorization modal choice
      if (result.otp) {
        setOtp(result.otp);
        Alert.alert('OTP Sent (Dev Mode)', `Your OTP code is: ${result.otp}`, [
          {
            text: 'Continue',
            onPress: () => {
              setStep('otp');
            },
          },
        ]);
      } else {
        setOtp('');
        Alert.alert('OTP Sent', `A 6-digit secure code has been sent to ${input}.`, [
          { text: 'Continue', onPress: () => setStep('otp') },
        ]);
      }
    }
  };

  const handleResendOtp = async () => {
    setLoading(true);
    clearError();
    const result = await sendOtp(identifier.trim(), 'auth');
    setLoading(false);
    if (result.success) {
      setResendTimer(30); // Reset timer
      setSmsAllowed(null); // Reset choice
      setOtp('');
      if (result.otp) {
        setOtp(result.otp);
        Alert.alert('OTP Resent (Dev Mode)', `Your new OTP code is: ${result.otp}`, [
          {
            text: 'Continue',
            onPress: () => {
              // Wait for step transition trigger
            },
          },
        ]);
      } else {
        Alert.alert('OTP Sent', `A new 6-digit secure code has been sent to ${identifier.trim()}.`);
      }
    }
  };

  // Auto-verify OTP when 6th digit is typed if SMS auto-detect is enabled
  const handleOtpChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    setOtp(cleaned);
    if (smsAllowed !== false && cleaned.length === 6) {
      autoVerifyOtp(cleaned);
    }
  };

  const autoVerifyOtp = async (code: string) => {
    setLoading(true);
    clearError();

    const token = await verifyOtp(identifier.trim(), code, 'auth');
    setLoading(false);

    if (token) {
      setOtpToken(token);
      if (savedIdentifier && savedIdentifier.trim().toLowerCase() === identifier.trim().toLowerCase()) {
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
    setLoading(true);
    clearError();

    const success = await loginWithPin(identifier.trim(), pinCode);
    setLoading(false);
    if (!success) {
      setPinState(''); // Clear input on error so they can retry
    }
  };

  const handleForgotPin = async () => {
    setLoading(true);
    clearError();
    const result = await sendOtp(identifier.trim(), 'change_pin');
    setLoading(false);

    if (result.success) {
      if (result.otp) {
        setOtp(result.otp);
        Alert.alert('OTP Sent (Dev Mode)', `Your OTP code is: ${result.otp}`, [
          {
            text: 'Continue',
            onPress: () => {
              setStep('otp');
              setResendTimer(30);
              setSmsAllowed(null);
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
              setSmsAllowed(null);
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
                {renderError()}
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Email or mobile number</Text>
                  <TextInput
                    style={[styles.input, isFocused && styles.inputFocused]}
                    placeholder="Enter your email address or mobile..."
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
                  <Text style={styles.helperText}>
                    Use email or mobile number with country code to receive a secure OTP.
                  </Text>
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

                {renderError()}
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>OTP Code</Text>
                  <TextInput
                    style={[styles.input, isFocused && styles.inputFocused]}
                    placeholder="000000"
                    placeholderTextColor="#8A8F98"
                    value={otp}
                    onChangeText={handleOtpChange}
                    keyboardType="number-pad"
                    maxLength={6}
                    autoFocus
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                  />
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

                {renderError()}
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Choose 6-Digit PIN</Text>
                  <TextInput
                    style={[styles.input, isFocused && styles.inputFocused]}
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

                {renderError()}
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Security PIN</Text>
                  <TextInput
                    style={[styles.input, isFocused && styles.inputFocused]}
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
                {smsAllowed === false && (
                  <TouchableOpacity
                    style={[styles.primaryButton, { marginBottom: Spacing.two }]}
                    onPress={() => autoVerifyOtp(otp)}
                    disabled={loading || otp.length !== 6}
                    activeOpacity={0.9}
                  >
                    {loading ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <Text style={styles.primaryButtonText}>Verify Code</Text>
                    )}
                  </TouchableOpacity>
                )}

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
                  }}
                >
                  <Text style={styles.textLinkText}>Change email/phone</Text>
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

      {/* SMS Permissions Bottom Sheet */}
      <Modal
        visible={showSmsModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSmsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Sheet Drag Handle */}
            <View style={styles.modalHandle} />

            <View style={styles.modalIconContainer}>
              <Ionicons name="chatbubble-ellipses-outline" size={32} color="#1A73E8" />
            </View>

            <Text style={styles.modalTitle}>Allow Message Access</Text>
            <Text style={styles.modalDescription}>
              PFM needs permission to scan incoming text messages to automatically detect and verify your secure 6-digit verification code.
            </Text>

            <View style={styles.modalButtonsContainer}>
              <TouchableOpacity
                style={styles.modalPrimaryButton}
                onPress={() => {
                  setSmsAllowed(true);
                  setShowSmsModal(false);
                  if (otp && otp.length === 6) {
                    autoVerifyOtp(otp);
                  }
                }}
              >
                <Text style={styles.modalPrimaryButtonText}>Allow Access</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalSecondaryButton}
                onPress={() => {
                  setSmsAllowed(false);
                  setShowSmsModal(false);
                  setOtp(''); // Reset to let them type manually
                }}
              >
                <Text style={styles.modalSecondaryButtonText}>Don't Allow</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
