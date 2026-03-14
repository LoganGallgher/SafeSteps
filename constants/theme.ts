/**
 * This file defines the simplified color and font themes for the app.
 * The goal is a clean, simple, and clear design.
 */

import { Platform } from 'react-native';

// --- Refined Simple Color Palette ---
const primaryColor = '#4CAF50'; // A clean green for primary actions
const accentColor = '#FFC107'; // A warm yellow for highlights
const backgroundColor = '#F5F5F5'; // Very light gray
const textColor = '#212121'; // Dark gray for primary text
const lightTextColor = '#757575'; // Medium gray for secondary text
const borderColor = '#E0E0E0'; // Light gray for borders

export const Colors = {
  light: { // Focusing only on a light theme for simplicity
    text: textColor,
    background: backgroundColor,
    tint: primaryColor, // Used for primary interactive elements
    accent: accentColor, // Used for secondary interactive elements or highlights
    icon: lightTextColor,
    tabIconDefault: lightTextColor,
    tabIconSelected: primaryColor,
    border: borderColor,
  },
  // Dark mode removed for simplicity as per the request for a "very simple" UI
};

// --- Simplified Fonts ---
export const Fonts = Platform.select({
  ios: {
    sans: 'System', // Use default system font
  },
  default: {
    sans: 'sans-serif', // Use default sans-serif for Android and other platforms
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  },
});