import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '../theme';

interface Props {
    children: React.ReactNode;
    style?: ViewStyle;
    glowing?: boolean;
    blurred?: boolean;
    noBorder?: boolean;
    padding?: number;
}

export const GlassCard: React.FC<Props> = ({
    children, style, glowing = false, blurred = false, noBorder = false, padding,
}) => {
    const { colors, borderRadius, isDarkMode } = useTheme();

    const cardStyle: ViewStyle = {
        backgroundColor: isDarkMode
            ? (glowing ? 'rgba(0, 212, 255, 0.04)' : 'rgba(26, 34, 53, 0.85)')
            : (glowing ? 'rgba(3, 35, 76, 0.04)' : 'rgba(255, 255, 255, 0.92)'),
        borderRadius: borderRadius.lg,
        borderWidth: noBorder ? 0 : 1,
        borderColor: isDarkMode
            ? (glowing ? 'rgba(0, 212, 255, 0.25)' : 'rgba(255, 255, 255, 0.07)')
            : (glowing ? 'rgba(3, 35, 76, 0.2)' : 'rgba(0, 0, 0, 0.06)'),
        padding: padding ?? 16,
        ...(glowing && {
            shadowColor: isDarkMode ? '#00D4FF' : '#03234c',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 20,
            elevation: 8,
        }),
        ...(!glowing && {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 12,
            elevation: 4,
        }),
    };

    if (blurred && isDarkMode) {
        return (
            <BlurView intensity={40} tint="dark" style={[cardStyle, style]}>
                {children}
            </BlurView>
        );
    }

    return (
        <View style={[cardStyle, style]}>
            {children}
        </View>
    );
};
