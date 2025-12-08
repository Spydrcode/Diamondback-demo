// Diamondback Propane brand theme for mobile surfaces.
export const diamondbackTheme = {
  colors: {
    // Deep, trustworthy primary for headers/buttons.
    primary: '#0B3D91',
    // Bold accent inspired by propane flame/orange highlights.
    accent: '#F28C28',
    // Light neutral app background.
    background: '#F7F8FB',
    // Card and surface background.
    cardBackground: '#FFFFFF',
    // Primary text color for high contrast.
    textPrimary: '#1F2933',
    // Secondary text for supporting details.
    textSecondary: '#4B5563',
    // Subtle border / divider.
    border: '#E1E5EB',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
  },
  radius: {
    sm: 6,
    md: 10,
    lg: 14,
  },
};

export type DiamondbackTheme = typeof diamondbackTheme;
