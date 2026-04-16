import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../theme';

interface Props {
    title: string;
    value: string | number;
    subtitle?: string;
    gradient?: readonly [string, string];
    icon?: React.ReactNode;
    size?: 'sm' | 'md' | 'lg';
}

export const DashboardStatCard: React.FC<Props> = ({
    title, value, subtitle, gradient, icon, size = 'md',
}) => {
    const { colors, borderRadius, typography, isDarkMode } = useTheme();

    const defaultGradient = gradient || (isDarkMode
        ? ['rgba(0, 212, 255, 0.12)', 'rgba(139, 92, 246, 0.08)'] as const
        : ['rgba(3, 35, 76, 0.06)', 'rgba(14, 165, 233, 0.06)'] as const);

    return (
        <LinearGradient
            colors={defaultGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
                styles.card,
                {
                    borderRadius: borderRadius.lg,
                    borderColor: isDarkMode ? 'rgba(0, 212, 255, 0.12)' : 'rgba(3, 35, 76, 0.08)',
                    borderWidth: 1,
                    padding: size === 'sm' ? 12 : 16,
                }
            ]}
        >
            <View style={styles.row}>
                {icon && <View style={styles.icon}>{icon}</View>}
                <View style={styles.texts}>
                    <Text style={[
                        size === 'lg' ? typography.h1 : size === 'md' ? typography.h2 : typography.h3,
                        { color: colors.text }
                    ]}>
                        {value}
                    </Text>
                    <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
                        {title}
                    </Text>
                    {subtitle && (
                        <Text style={[typography.label, { color: colors.textMuted, marginTop: 4, fontSize: 10 }]}>
                            {subtitle}
                        </Text>
                    )}
                </View>
            </View>
        </LinearGradient>
    );
};

// Legacy alias
export const StatsCard = DashboardStatCard;

const styles = StyleSheet.create({
    card: {
        flex: 1,
        margin: 4,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    icon: {
        marginRight: 12,
    },
    texts: {
        flex: 1,
    },
});
