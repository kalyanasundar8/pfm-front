import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// On Android, account for the navigation bar height so the sheet sits above it
const NAV_BAR_HEIGHT =
  Platform.OS === 'android'
    ? Math.max(0, Dimensions.get('screen').height - Dimensions.get('window').height)
    : 0;

interface AnimatedModalProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export function AnimatedModal({ visible, onClose, children }: AnimatedModalProps) {
  const [shouldRender, setShouldRender] = useState(visible);
  const animValue = useRef(new Animated.Value(visible ? 1 : 0)).current;

  useEffect(() => {
    if (visible) {
      setShouldRender(true);
      animValue.setValue(0);
      Animated.timing(animValue, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(animValue, {
        toValue: 0,
        duration: 250,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) setShouldRender(false);
      });
    }
  }, [visible]);

  if (!shouldRender) return null;

  const backdropOpacity = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.45],
  });

  const sheetTranslateY = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [SCREEN_HEIGHT, 0],
  });

  return (
    <Modal
      transparent
      visible={shouldRender}
      onRequestClose={onClose}
      statusBarTranslucent
      presentationStyle="overFullScreen"
    >
      {/* KeyboardAvoidingView must wrap the entire modal content so that
          on Android the sheet slides up when the keyboard appears.
          Using 'padding' behaviour on both platforms so the sheet shrinks
          (via its maxHeight) instead of the children being clipped. */}
      <KeyboardAvoidingView
        style={styles.kavWrapper}
        behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
        // On Android the status bar is translucent so we need to offset
        // by the extra height that statusBarTranslucent adds.
        keyboardVerticalOffset={0}
      >
        {/* Dimmed backdrop — fills the whole screen above the sheet */}
        <TouchableWithoutFeedback onPress={onClose}>
          <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]} />
        </TouchableWithoutFeedback>

        {/* Sheet pinned to bottom via absolute positioning */}
        <Animated.View
          style={[
            styles.sheetWrapper,
            { transform: [{ translateY: sheetTranslateY }] },
            Platform.OS === 'android' && { marginBottom: NAV_BAR_HEIGHT },
          ]}
        >
          {children}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  kavWrapper: {
    // Fill the full screen. The KAV shrinks itself (from the bottom) when the
    // keyboard appears, which pushes the absolutely-positioned sheet up.
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000',
  },
  sheetWrapper: {
    // No longer uses absolute positioning — the KAV flex layout naturally
    // places this at the bottom. The sheet itself controls its own height.
    width: '100%',
  },
});
