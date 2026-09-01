import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import type { ReactNode } from 'react';
import { Component, useEffect } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';

// ─── Root Error Boundary ────────────────────────────────────────────────────
// Catches any JS runtime exceptions that would otherwise cause a flash crash
class RootErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error?.message || String(error) };
  }

  componentDidCatch(error: Error, info: any) {
    console.error('[RootErrorBoundary] Caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, backgroundColor: '#0d1117', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <Text style={{ color: '#ff4444', fontSize: 20, fontWeight: 'bold', marginBottom: 12 }}>App Error</Text>
          <Text style={{ color: '#cccccc', fontSize: 13, textAlign: 'center', marginBottom: 20 }}>
            The app encountered an error on startup. Please restart.
          </Text>
          <ScrollView style={{ maxHeight: 300, backgroundColor: '#1c1c1e', borderRadius: 8, padding: 12 }}>
            <Text style={{ color: '#ff8c00', fontSize: 11, fontFamily: 'monospace' }}>
              {this.state.error}
            </Text>
          </ScrollView>
        </View>
      );
    }
    return this.props.children;
  }
}
// ────────────────────────────────────────────────────────────────────────────
import { Colors } from '@/constants/theme';
import { useAuthStore } from '@/store/auth';
import {
  InstrumentSans_400Regular,
  InstrumentSans_500Medium,
  InstrumentSans_600SemiBold,
  InstrumentSans_700Bold,
  useFonts,
} from '@expo-google-fonts/instrument-sans';
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_700Bold,
} from '@expo-google-fonts/jetbrains-mono';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stack, usePathname, useRouter, useSegments } from 'expo-router';
import { ArrowLeftRight, Landmark, Search, Sliders, BarChart3 } from 'lucide-react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { SidebarDrawer } from '@/components/SidebarDrawer';
import { Fonts } from '@/constants/theme';
import { useUiStore } from '@/store/ui';

function CustomTabButton({ label, Icon, path }: { label: string; Icon: any; path: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const focused = (
    (path === '/' && pathname === '/') ||
    (path === '/accounts' && pathname === '/accounts') ||
    (path === '/budgets' && pathname === '/budgets') ||
    (path === '/analytics' && pathname === '/analytics')
  );

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => {
        if (pathname !== path) {
          router.push(path as any);
        }
      }}
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        height: 54,
      }}
    >
      <View style={{ alignItems: 'center' }}>
        <Icon size={20} color={focused ? '#1A73E8' : '#8A8F98'} />
        <Text
          style={{
            fontFamily: Fonts.sansBold,
            fontSize: 10,
            color: focused ? '#1A73E8' : '#8A8F98',
            marginTop: 4,
          }}
        >
          {label}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

/** Search button – navigates to dedicated search page */
function SearchTabButton() {
  const pathname = usePathname();
  const router = useRouter();
  const focused = pathname === '/search';

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => {
        if (pathname !== '/search') {
          router.push('/search');
        }
      }}
      style={{ flex: 1, justifyContent: 'center', alignItems: 'center', height: 54 }}
    >
      <Search size={20} color={focused ? '#1A73E8' : '#8A8F98'} />
      <Text
        style={{
          fontFamily: Fonts.sansBold,
          fontSize: 10,
          color: focused ? '#1A73E8' : '#8A8F98',
          marginTop: 4,
        }}
      >
        Search
      </Text>
    </TouchableOpacity>
  );
}

function BottomNavBar() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { isAuthenticated } = useAuthStore();
  const isAnyModalOpen = useUiStore((state) => state.filterModalVisible);

  // Show bottom bar on primary tabs
  const isMainTab = pathname === '/' || pathname === '/accounts' || pathname === '/budgets' || pathname === '/analytics';

  if (!isAuthenticated || isAnyModalOpen || !isMainTab) {
    return null;
  }

  return (
    <View
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: '#EBEBEB',
        flexDirection: 'row',
        height: 56 + (insets.bottom > 0 ? insets.bottom : 8),
        paddingBottom: insets.bottom > 0 ? insets.bottom : 6,
        paddingTop: 4,
        elevation: 0,
        shadowOpacity: 0,
      }}
    >
      <CustomTabButton label="Transactions" Icon={ArrowLeftRight} path="/" />
      <CustomTabButton label="Accounts" Icon={Landmark} path="/accounts" />
      <CustomTabButton label="Budgets" Icon={Sliders} path="/budgets" />
      <CustomTabButton label="Reports" Icon={BarChart3} path="/analytics" />
      <SearchTabButton />
    </View>
  );
}

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync().catch(() => { });

import { startAutomaticSmsListener, stopAutomaticSmsListener, resetSmsListenerFlag } from '@/utils/bank-sms-parser';
import { isSmsTrackingEnabled } from '@/utils/sms-auth';

function AppLayout() {
  const { isAuthenticated, isChecking, checkSession } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  const [loaded, error] = useFonts({
    InstrumentSans_400Regular,
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
    InstrumentSans_700Bold,
    JetBrainsMono_400Regular,
    JetBrainsMono_700Bold,
  });

  useEffect(() => {
    checkSession();
  }, []);

  // Background SMS listener management
  useEffect(() => {
    let mounted = true;

    async function manageSmsListener() {
      if (!isAuthenticated) {
        stopAutomaticSmsListener();
        resetSmsListenerFlag();
        return;
      }

      const trackingActive = await isSmsTrackingEnabled();
      if (trackingActive && mounted) {
        startAutomaticSmsListener(useAuthStore.getState().token ?? undefined);
      } else {
        stopAutomaticSmsListener();
      }
    }

    manageSmsListener();

    return () => {
      mounted = false;
      stopAutomaticSmsListener();
    };
  }, [isAuthenticated]);

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync().catch(() => { });
    }
  }, [loaded, error]);

  // Auth gate navigation
  useEffect(() => {
    if (isChecking || !loaded) return;

    const inAuthGroup = segments[0] === 'auth';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/auth');
    } else if (isAuthenticated && inAuthGroup) {
      router.replace('/');
    }
  }, [isAuthenticated, isChecking, segments, loaded]);

  if (!loaded && !error) {
    return null;
  }

  if (isChecking) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.dark.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#1A73E8" />
      </View>
    );
  }

  return (
    <ThemeProvider value={DefaultTheme}>
      <>
        <StatusBar style="dark" backgroundColor="#FFFFFF" translucent={false} />
        {isAuthenticated && <AnimatedSplashOverlay />}
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'slide_from_right',
            contentStyle: { backgroundColor: '#F9F9FB' },
          }}
        >
          <Stack.Screen name="index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="accounts" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="budgets" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="analytics" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="add-transaction" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="add-account" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="add-budget" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="manage-categories" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="profile" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="search" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="settings" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="explore" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="auth" options={{ animation: 'fade' }} />
        </Stack>
        <BottomNavBar />
        <SidebarDrawer />
      </>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <RootErrorBoundary>
      <SafeAreaProvider>
        <AppLayout />
      </SafeAreaProvider>
    </RootErrorBoundary>
  );
}
