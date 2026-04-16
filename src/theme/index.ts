// ═══════════════════════════════════════════════════
// RM TAWSSIL — FUTURISTIC GLOWING DESIGN SYSTEM
// ═══════════════════════════════════════════════════

import { useThemeStore } from '../store/useThemeStore';

// Core palette
const palette = {
    // Blues
    neonBlue: '#00D4FF',
    electricBlue: '#0EA5E9',
    royalBlue: '#2563EB',
    deepBlue: '#1E40AF',
    navy: '#03234c',

    // Darks
    void: '#030712',
    abyss: '#070D1A',
    darkBg: '#0B0F1C',
    darkSurface: '#111827',
    darkCard: '#1A2235',
    darkBorder: 'rgba(0, 212, 255, 0.12)',

    // Lights
    white: '#FFFFFF',
    offWhite: '#F8FAFF',
    lightBg: '#EEF4FF',
    lightSurface: '#FFFFFF',
    lightCard: '#F0F6FF',
    lightBorder: '#DBEAFE',

    // Accents
    cyan: '#22D3EE',
    violet: '#8B5CF6',
    emerald: '#10B981',
    amber: '#F59E0B',
    rose: '#F43F5E',

    // Glows
    glowBlue: 'rgba(0, 212, 255, 0.3)',
    glowCyan: 'rgba(34, 211, 238, 0.25)',
    glowViolet: 'rgba(139, 92, 246, 0.25)',
    glowEmerald: 'rgba(16, 185, 129, 0.25)',

    transparent: 'transparent',
};

export const lightColors = {
    primary: '#03234c',
    primaryLight: '#1E40AF',
    primaryGlow: 'rgba(3, 35, 76, 0.15)',
    secondary: '#0EA5E9',
    secondaryGlow: 'rgba(14, 165, 233, 0.2)',
    accent: '#22D3EE',
    accentGlow: 'rgba(34, 211, 238, 0.2)',

    background: '#EEF4FF',
    surface: '#FFFFFF',
    card: '#F0F6FF',
    cardBorder: '#DBEAFE',
    border: '#BFDBFE',

    text: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#94A3B8',
    textOnPrimary: '#FFFFFF',

    success: '#10B981',
    successBg: 'rgba(16, 185, 129, 0.12)',
    warning: '#F59E0B',
    warningBg: 'rgba(245, 158, 11, 0.12)',
    danger: '#F43F5E',
    dangerBg: 'rgba(244, 63, 94, 0.12)',
    info: '#0EA5E9',
    infoBg: 'rgba(14, 165, 233, 0.12)',
    violet: '#8B5CF6',
    violetBg: 'rgba(139, 92, 246, 0.12)',

    // Gradients
    gradientPrimary: ['#03234c', '#1E40AF'] as const,
    gradientSecondary: ['#0EA5E9', '#22D3EE'] as const,
    gradientCard: ['#F0F6FF', '#DBEAFE'] as const,
    gradientHero: ['#03234c', '#1E3A8A', '#2563EB'] as const,
    gradientAccent: ['#0EA5E9', '#8B5CF6'] as const,

    // Tab bar
    tabBar: '#FFFFFF',
    tabBarBorder: '#BFDBFE',
    tabActive: '#03234c',
    tabInactive: '#94A3B8',
    white: '#FFFFFF',
    black: '#000000',
};

export const darkColors = {
    primary: '#00D4FF',
    primaryLight: '#0EA5E9',
    primaryGlow: 'rgba(0, 212, 255, 0.25)',
    secondary: '#22D3EE',
    secondaryGlow: 'rgba(34, 211, 238, 0.2)',
    accent: '#8B5CF6',
    accentGlow: 'rgba(139, 92, 246, 0.2)',

    background: '#0B0F1C',
    surface: '#111827',
    card: '#1A2235',
    cardBorder: 'rgba(0, 212, 255, 0.12)',
    border: 'rgba(255, 255, 255, 0.08)',

    text: '#F0F9FF',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',
    textOnPrimary: '#0B0F1C',

    success: '#10B981',
    successBg: 'rgba(16, 185, 129, 0.15)',
    warning: '#F59E0B',
    warningBg: 'rgba(245, 158, 11, 0.15)',
    danger: '#F43F5E',
    dangerBg: 'rgba(244, 63, 94, 0.15)',
    info: '#0EA5E9',
    infoBg: 'rgba(14, 165, 233, 0.15)',
    violet: '#8B5CF6',
    violetBg: 'rgba(139, 92, 246, 0.15)',

    // Gradients
    gradientPrimary: ['#0B0F1C', '#111827'] as const,
    gradientSecondary: ['#00D4FF', '#22D3EE'] as const,
    gradientCard: ['#1A2235', '#111827'] as const,
    gradientHero: ['#0B0F1C', '#0F1A2E', '#1A2A4A'] as const,
    gradientAccent: ['#00D4FF', '#8B5CF6'] as const,

    // Tab bar
    tabBar: '#111827',
    tabBarBorder: 'rgba(0, 212, 255, 0.15)',
    tabActive: '#00D4FF',
    tabInactive: '#4B5563',
    white: '#FFFFFF',
    black: '#000000',
};

export const spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
    xxxl: 64,
};

export const borderRadius = {
    xs: 6,
    sm: 10,
    md: 16,
    lg: 20,
    xl: 28,
    xxl: 36,
    round: 9999,
};

export const typography = {
    display: { fontSize: 42, fontWeight: '900' as const, letterSpacing: -1.5 },
    h1: { fontSize: 32, fontWeight: '800' as const, letterSpacing: -0.8 },
    h2: { fontSize: 24, fontWeight: '700' as const, letterSpacing: -0.4 },
    h3: { fontSize: 18, fontWeight: '700' as const, letterSpacing: -0.2 },
    h4: { fontSize: 16, fontWeight: '600' as const },
    subtitle: { fontSize: 15, fontWeight: '600' as const },
    body: { fontSize: 15, fontWeight: '400' as const, lineHeight: 22 },
    bodySmall: { fontSize: 13, fontWeight: '400' as const, lineHeight: 20 },
    caption: { fontSize: 12, fontWeight: '500' as const },
    label: { fontSize: 11, fontWeight: '700' as const, letterSpacing: 0.8, textTransform: 'uppercase' as const },
};

export const shadows = {
    none: {},
    xs: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 1,
    },
    sm: {
        shadowColor: '#03234c',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 3,
    },
    md: {
        shadowColor: '#03234c',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 20,
        elevation: 6,
    },
    lg: {
        shadowColor: '#00D4FF',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.15,
        shadowRadius: 32,
        elevation: 12,
    },
    glow: {
        shadowColor: '#00D4FF',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 16,
        elevation: 16,
    },
};

export const useTheme = () => {
    const { isDarkMode } = useThemeStore();
    const colors = isDarkMode ? darkColors : lightColors;
    return {
        colors,
        isDarkMode,
        spacing,
        borderRadius,
        typography,
        shadows,
        palette,
    };
};

// Default exports for backward compatibility with static imports
export const colors = lightColors;
export const theme = {
    colors: lightColors,
    spacing,
    borderRadius,
    typography,
    shadows,
    palette,
};
