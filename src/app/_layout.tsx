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

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { SidebarDrawer } from '@/components/SidebarDrawer';
import { Fonts } from '@/constants/theme';
import { useUiStore } from '@/store/ui';
import { Tabs, usePathname, useRouter, useSegments } from 'expo-router';
import { ArrowLeftRight, Landmark, Search, Sliders } from 'lucide-react-native';

function CustomTabButton({ onPress, Icon, label }: any) {
  const pathname = usePathname();
  const focused = (
    (label === 'Transactions' && pathname === '/') ||
    (label === 'Accounts' && pathname === '/accounts') ||
    (label === 'Budgets' && pathname === '/budgets') ||
    (label === 'Reports' && pathname === '/analytics')
  );

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        height: 60,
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
  const router = useRouter();
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => router.push('/search')}
      style={{ flex: 1, justifyContent: 'center', alignItems: 'center', height: 60 }}
    >
      <Search size={20} color="#8A8F98" />
      <Text
        style={{
          fontFamily: Fonts.sansBold,
          fontSize: 10,
          color: '#8A8F98',
          marginTop: 4,
        }}
      >
        Search
      </Text>
    </TouchableOpacity>
  );
}

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync().catch(() => { });

import { startAutomaticSmsListener, stopAutomaticSmsListener, resetSmsListenerFlag } from '@/utils/bank-sms-parser';
import { isSmsTrackingEnabled } from '@/utils/sms-auth';

function AppLayout() {
  const { isAuthenticated, isChecking, checkSession } = useAuthStore();
  const insets = useSafeAreaInsets();
  const segments = useSegments();
  const router = useRouter();

  // Filter modal still uses bottom sheet overlay
  const isAnyModalOpen = useUiStore((state) => state.filterModalVisible);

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

  useEffect(() => {
    if (isAuthenticated) {
      // Reset the listener flag so it re-registers correctly after login/re-auth
      resetSmsListenerFlag();
      // Only start the SMS listener if the user had it enabled
      isSmsTrackingEnabled().then((enabled) => {
        if (enabled) {
          startAutomaticSmsListener(useAuthStore.getState().token ?? undefined);
        }
      });
    } else {
      // Stop listener and polling when user logs out or is unauthenticated
      stopAutomaticSmsListener();
    }
  }, [isAuthenticated]);

  // Monitor auth state and automatically redirect
  useEffect(() => {
    if ((!loaded && !error) || isChecking) return;

    const inAuthScreen = segments[0] === 'auth';

    if (!isAuthenticated && !inAuthScreen) {
      router.replace('/auth');
    } else if (isAuthenticated && inAuthScreen) {
      router.replace('/');
    }
  }, [isAuthenticated, isChecking, loaded, error, segments]);

  useEffect(() => {
    if ((loaded || error) && !isChecking) {
      SplashScreen.hideAsync().catch(() => { });
    }
  }, [loaded, error, isChecking]);

  if ((!loaded && !error) || isChecking) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.dark.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={Colors.dark.green} />
      </View>
    );
  }

  return (
    <ThemeProvider value={DefaultTheme}>
      <>
        <StatusBar style="dark" backgroundColor="#FFFFFF" translucent={false} />
        {isAuthenticated && <AnimatedSplashOverlay />}
        <Tabs
          screenOptions={{
            tabBarActiveTintColor: '#1A73E8',
            tabBarInactiveTintColor: '#8A8F98',
            tabBarStyle: {
              backgroundColor: '#FFFFFF',
              borderTopWidth: 1,
              borderTopColor: '#EBEBEB',
              shadowOpacity: 0,
              elevation: 0,
              height: 60 + insets.bottom,
              paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
              paddingTop: 8,
              // Dynamically hide the tab bar on the AuthScreen or when any modal is open
              display: (isAuthenticated && !isAnyModalOpen) ? 'flex' : 'none',
            },
            tabBarLabelStyle: {
              fontFamily: Fonts.sansBold,
              fontSize: 10,
            },
            headerShown: false,
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: 'Transactions',
              tabBarButton: (props) => <CustomTabButton {...props} Icon={ArrowLeftRight} label="Transactions" />,
              tabBarStyle: {
                display: (isAuthenticated && !isAnyModalOpen) ? 'flex' : 'none',
                backgroundColor: '#FFFFFF',
                borderTopWidth: 1,
                borderTopColor: '#EBEBEB',
                shadowOpacity: 0,
                elevation: 0,
                height: 60 + insets.bottom,
                paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
                paddingTop: 8,
              }
            }}
          />
          <Tabs.Screen
            name="accounts"
            options={{
              title: 'Accounts',
              tabBarButton: (props) => <CustomTabButton {...props} Icon={Landmark} label="Accounts" />,
              tabBarStyle: {
                display: (isAuthenticated && !isAnyModalOpen) ? 'flex' : 'none',
                backgroundColor: '#FFFFFF',
                borderTopWidth: 1,
                borderTopColor: '#EBEBEB',
                shadowOpacity: 0,
                elevation: 0,
                height: 60 + insets.bottom,
                paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
                paddingTop: 8,
              }
            }}
          />

          <Tabs.Screen
            name="budgets"
            options={{
              title: 'Budgets',
              tabBarButton: (props) => <CustomTabButton {...props} Icon={Sliders} label="Budgets" />,
              tabBarStyle: {
                display: (isAuthenticated && !isAnyModalOpen) ? 'flex' : 'none',
                backgroundColor: '#FFFFFF',
                borderTopWidth: 1,
                borderTopColor: '#EBEBEB',
                shadowOpacity: 0,
                elevation: 0,
                height: 60 + insets.bottom,
                paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
                paddingTop: 8,
              }
            }}
          />
          <Tabs.Screen
            name="analytics"
            options={{
              title: 'Search',
              tabBarButton: () => <SearchTabButton />,
              tabBarStyle: {
                display: (isAuthenticated && !isAnyModalOpen) ? 'flex' : 'none',
                backgroundColor: '#FFFFFF',
                borderTopWidth: 1,
                borderTopColor: '#EBEBEB',
                shadowOpacity: 0,
                elevation: 0,
                height: 60 + insets.bottom,
                paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
                paddingTop: 8,
              }
            }}
          />
          <Tabs.Screen
            name="add-transaction"
            options={{ href: null }}
          />
          <Tabs.Screen
            name="add-account"
            options={{ href: null }}
          />
          <Tabs.Screen
            name="add-budget"
            options={{ href: null }}
          />
          <Tabs.Screen
            name="manage-categories"
            options={{ href: null }}
          />
          <Tabs.Screen
            name="profile"
            options={{ href: null }}
          />
          {/* Hide other files from the tab bar if they are created by expo-router auto-discovery */}
          <Tabs.Screen
            name="search"
            options={{
              href: null,
            }}
          />
          <Tabs.Screen
            name="explore"
            options={{
              href: null,
            }}
          />
          <Tabs.Screen
            name="settings"
            options={{
              href: null,
            }}
          />
          <Tabs.Screen
            name="auth"
            options={{
              href: null,
            }}
          />
        </Tabs>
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
