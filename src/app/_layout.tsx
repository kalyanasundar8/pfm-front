import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useColorScheme, View, ActivityIndicator, Text, ScrollView, TouchableOpacity, Easing, Animated } from 'react-native';
import { useEffect, Component, useRef } from 'react';
import type { ReactNode } from 'react';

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
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useFonts,
  InstrumentSans_400Regular,
  InstrumentSans_500Medium,
  InstrumentSans_600SemiBold,
  InstrumentSans_700Bold,
} from '@expo-google-fonts/instrument-sans';
import {
  Fraunces_400Regular,
  Fraunces_700Bold,
} from '@expo-google-fonts/fraunces';
import { useAuthStore } from '@/store/auth';
import { Colors } from '@/constants/theme';

import { Tabs, useRouter, useSegments, usePathname } from 'expo-router';
import { Landmark, ArrowLeftRight, Sliders, BarChart3, User as UserIcon } from 'lucide-react-native';
import { Fonts } from '@/constants/theme';
import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { SidebarDrawer } from '@/components/SidebarDrawer';
import { useUiStore } from '@/store/ui';

function CustomTabButton({ onPress, Icon, label }: any) {
  const pathname = usePathname();
  const focused = (
    (label === 'Transactions' && pathname === '/') ||
    (label === 'Accounts' && pathname === '/accounts') ||
    (label === 'Budgets' && pathname === '/budgets') ||
    (label === 'Reports' && pathname === '/analytics')
  );
  const scaleValue = useRef(new Animated.Value(focused ? 1.15 : 1.0)).current;

  useEffect(() => {
    Animated.spring(scaleValue, {
      toValue: focused ? 1.15 : 1.0,
      friction: 5,
      tension: 40,
      useNativeDriver: true,
    }).start();
  }, [focused]);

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
      <Animated.View style={{ transform: [{ scale: scaleValue }], alignItems: 'center' }}>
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
      </Animated.View>
    </TouchableOpacity>
  );
}

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync().catch(() => {});

function AppLayout() {
  const { isAuthenticated, isChecking, checkSession } = useAuthStore();
  const insets = useSafeAreaInsets();
  const segments = useSegments();
  const router = useRouter();

  // Read global modal visibility from UI store
  const isAnyModalOpen = useUiStore((state) =>
    state.addTransactionModalVisible ||
    state.addAccountModalVisible ||
    state.addCategoryModalVisible ||
    state.filterModalVisible ||
    state.addBudgetModalVisible
  );

  const [loaded, error] = useFonts({
    InstrumentSans_400Regular,
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
    InstrumentSans_700Bold,
    Fraunces_400Regular,
    Fraunces_700Bold,
  });

  useEffect(() => {
    checkSession();
  }, []);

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
      SplashScreen.hideAsync().catch(() => {});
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
              title: 'Reports',
              tabBarButton: (props) => <CustomTabButton {...props} Icon={BarChart3} label="Reports" />,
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
            name="profile"
            options={{
              href: null,
            }}
          />
          {/* Hide other files from the tab bar if they are created by expo-router auto-discovery */}
          <Tabs.Screen
            name="explore"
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
