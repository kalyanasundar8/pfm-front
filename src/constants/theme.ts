/**
 * Design tokens for the Personal Finance Manager app.
 *
 * Spacing follows an 8-point grid system — every value is a multiple of 8.
 * Border radius is fixed at 5 px everywhere (per design spec).
 */

import "@/global.css";

import { Platform } from "react-native";

export const Colors = {
  light: {
    text: "#000000",
    background: "#F9F9FB",
    backgroundElement: "#FFFFFF",
    backgroundSelected: "#F1F2F5",
    textSecondary: "#6B7280",
    green: "#10B981",
    red: "#EF4444",
    blue: "#1A73E8",
  },
  dark: {
    text: "#000000",
    background: "#fdfdfd",
    backgroundElement: "#FFFFFF",
    backgroundSelected: "#F1F2F5",
    textSecondary: "#6B7280",
    green: "#10B981",
    red: "#EF4444",
    blue: "#1A73E8",
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = {
  // Instrument Sans — headings, labels, body text
  sans:
    Platform.OS === "web"
      ? "Instrument Sans, sans-serif"
      : "InstrumentSans_400Regular",
  sansMedium:
    Platform.OS === "web"
      ? "Instrument Sans, sans-serif"
      : "InstrumentSans_500Medium",
  sansSemiBold:
    Platform.OS === "web"
      ? "Instrument Sans, sans-serif"
      : "InstrumentSans_600SemiBold",
  sansBold:
    Platform.OS === "web"
      ? "Instrument Sans, sans-serif"
      : "InstrumentSans_700Bold",

  // JetBrains Mono — currency / number display
  numbers:
    Platform.OS === "web"
      ? "JetBrains Mono, monospace"
      : "JetBrainsMono_400Regular",
  numbersBold:
    Platform.OS === "web"
      ? "JetBrains Mono, monospace"
      : "JetBrainsMono_700Bold",
};

/**
 * 8-point spacing grid.
 *
 *  one   =  8 px
 *  two   = 16 px
 *  three = 24 px
 *  four  = 32 px
 *  five  = 40 px
 *  six   = 48 px
 *  eight = 64 px
 *
 * All padding, margin, and gap values must use one of these tokens.
 * Border radius is NOT derived from spacing — see borderRadius below.
 */
export const Spacing = {
  one: 8, // 1×8
  two: 16, // 2×8
  three: 24, // 3×8
  four: 32, // 4×8
  five: 40, // 5×8
  six: 48, // 6×8
  eight: 64, // 8×8
  /** 5 px — applied to every non-circular element per design spec */
  borderRadiusCard: 5,
  borderRadiusElement: 5,
} as const;

export const BottomTabInset = Platform.select({ ios: 84, android: 88 }) ?? 88;
export const MaxContentWidth = 800;

export const ButtonSystem = {
  primary: {
    backgroundColor: Colors.dark.blue,
    borderRadius: Spacing.borderRadiusElement,
    justifyContent: "center",
    alignItems: "center",
  },
  primaryText: {
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    color: "#FFFFFF",
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.dark.blue,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 8,
  },
} as const;
