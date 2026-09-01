// ─── SidebarDrawer ────────────────────────────────────────────────────────────

import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  TouchableWithoutFeedback,
  Platform,
  Easing,
  ScrollView,
} from 'react-native';
import { useRouter, useSegments } from 'expo-router';
import { useAuthStore } from '@/store/auth';
import { useUiStore } from '@/store/ui';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import {
  ArrowLeftRight,
  Landmark,
  Sliders,
  User as UserIcon,
  LogOut,
  Settings,
  X,
  BarChart3,
} from 'lucide-react-native';


const { width } = Dimensions.get('window');
const SIDEBAR_WIDTH = Math.min(width * 0.78, 300);

export function SidebarDrawer() {
  const { sidebarOpen, setSidebarOpen } = useUiStore();
  const { savedIdentifier, user, logout } = useAuthStore();
  const displayIdentifier = user?.name || user?.email || user?.phone || savedIdentifier;
  const router = useRouter();
  const segments = useSegments();

  // Local mounting visibility state to allow animations on exit
  const [visible, setVisible] = useState(sidebarOpen);
  const animValue = useRef(new Animated.Value(sidebarOpen ? 1 : 0)).current;

  useEffect(() => {
    if (sidebarOpen) {
      setVisible(true);
      animValue.setValue(0);
      Animated.timing(animValue, {
        toValue: 1,
        duration: 250,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(animValue, {
        toValue: 0,
        duration: 200,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) setVisible(false);
      });
    }
  }, [sidebarOpen]);

  if (!visible) return null;

  // Intercept segment routing highlights
  const currentTab = segments[0] || 'index';

  const translateX = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-SIDEBAR_WIDTH, 0],
  });

  const overlayOpacity = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.4],
  });

  const handleNav = (path: string) => {
    setSidebarOpen(false);
    // Timeout gives drawer animation time to close before route transition
    setTimeout(() => {
      router.push(path as any);
    }, 150);
  };
  const navigateTo = handleNav;

  const handleLogout = () => {
    setSidebarOpen(false);
    setTimeout(() => {
      logout();
      router.replace('/auth');
    }, 150);
  };

  return (
    <View style={StyleSheet.absoluteFill}>
      {/* Dimmed Overlay */}
      <TouchableWithoutFeedback onPress={() => setSidebarOpen(false)}>
        <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]} />
      </TouchableWithoutFeedback>

      {/* Slide-out Sidebar */}
      <Animated.View style={[styles.sidebar, { transform: [{ translateX }] }]}>
        {/* Header containing User Info */}
        <View style={styles.header}>
          <View style={styles.userInfo}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {displayIdentifier ? displayIdentifier.substring(0, 2).toUpperCase() : 'U'}
              </Text>
            </View>
            <View style={styles.userMeta}>
              <Text style={styles.userName} numberOfLines={1}>
                {displayIdentifier || 'User'}
              </Text>
              <Text style={styles.userRole}>Personal Tier</Text>
            </View>
          </View>
          <TouchableOpacity onPress={() => setSidebarOpen(false)} style={styles.closeBtn}>
            <X size={18} color={Colors.dark.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Navigation list */}
        <ScrollView style={styles.menuList} showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionLabel}>Navigation</Text>

          <TouchableOpacity
            style={[styles.menuItem, (currentTab as string) === 'index' && styles.menuItemActive]}
            onPress={() => navigateTo('/')}
          >
            <ArrowLeftRight size={18} color={(currentTab as string) === 'index' ? '#1A73E8' : '#4B5563'} />
            <Text style={[styles.menuItemText, (currentTab as string) === 'index' && styles.menuItemTextActive]}>
              Transactions
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuItem, currentTab === 'accounts' && styles.menuItemActive]}
            onPress={() => navigateTo('/accounts')}
          >
            <Landmark size={18} color={currentTab === 'accounts' ? '#1A73E8' : '#4B5563'} />
            <Text style={[styles.menuItemText, currentTab === 'accounts' && styles.menuItemTextActive]}>
              Accounts
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuItem, currentTab === 'budgets' && styles.menuItemActive]}
            onPress={() => navigateTo('/budgets')}
          >
            <Sliders size={18} color={currentTab === 'budgets' ? '#1A73E8' : '#4B5563'} />
            <Text style={[styles.menuItemText, currentTab === 'budgets' && styles.menuItemTextActive]}>
              Budgets
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuItem, currentTab === 'analytics' && styles.menuItemActive]}
            onPress={() => navigateTo('/analytics')}
          >
            <BarChart3 size={18} color={currentTab === 'analytics' ? '#1A73E8' : '#4B5563'} />
            <Text style={[styles.menuItemText, currentTab === 'analytics' && styles.menuItemTextActive]}>
              Reports
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuItem, currentTab === 'profile' && styles.menuItemActive]}
            onPress={() => navigateTo('/profile')}
          >
            <UserIcon size={18} color={currentTab === 'profile' ? '#1A73E8' : '#4B5563'} />
            <Text style={[styles.menuItemText, currentTab === 'profile' && styles.menuItemTextActive]}>
              Profile
            </Text>
          </TouchableOpacity>

          <View style={styles.divider} />

          <Text style={styles.sectionLabel}>Settings</Text>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => {
              setSidebarOpen(false);
              alert('Settings: Preferences config coming soon!');
            }}
          >
            <Settings size={18} color="#4B5563" />
            <Text style={styles.menuItemText}>Account Preferences</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Footer Log Out button */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <LogOut size={16} color={Colors.dark.red} />
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}



const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000',
  },
  sidebar: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: SIDEBAR_WIDTH,
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    shadowColor: '#000000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three, // 16
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 8,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 5,              // design spec: 5px
    backgroundColor: 'rgba(26,115,232,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  avatarText: {
    fontFamily: Fonts.sansBold,
    fontSize: 14,
    color: '#1A73E8',
  },
  userMeta: {
    flex: 1,
  },
  userName: {
    fontFamily: Fonts.sansBold,
    fontSize: 13,
    color: Colors.dark.text,
  },
  userRole: {
    fontFamily: Fonts.sans,
    fontSize: 10,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  menuList: {
    flex: 1,
    paddingHorizontal: 12,
    paddingTop: 16,
  },
  sectionLabel: {
    fontFamily: Fonts.sansBold,
    fontSize: 9,
    letterSpacing: 0.8,
    color: Colors.dark.textSecondary,
    textTransform: 'uppercase',
    marginBottom: 8,
    paddingHorizontal: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 5,              // design spec: 5px
    gap: 12,
    marginBottom: 4,
  },
  menuItemActive: {
    backgroundColor: 'rgba(26, 115, 232, 0.06)',
  },
  menuItemText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    color: '#4B5563',
  },
  menuItemTextActive: {
    color: '#1A73E8',
    fontFamily: Fonts.sansBold,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 16,
  },
  footer: {
    padding: Spacing.three,       // 16
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  logoutText: {
    fontFamily: Fonts.sansBold,
    fontSize: 13,
    color: Colors.dark.red,
  },
});
