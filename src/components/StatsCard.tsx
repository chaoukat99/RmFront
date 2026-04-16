import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme';

interface Props {
    title: string;
    value: string | number;
    icon?: React.ReactNode;
}

export const StatsCard: React.FC<Props> = ({ title, value, icon }) => {
    const { colors, borderRadius, spacing, typography, shadows } = useTheme();

    return (
        <View style={[styles.card, {
            backgroundColor: colors.surface,
            borderRadius: borderRadius.lg,
            borderColor: colors.border,
            marginHorizontal: spacing.sm,
            marginBottom: spacing.md,
            padding: spacing.lg,
            ...shadows.sm,
        }]}>
            <View style={styles.info}>
                <Text style={[styles.title, { color: colors.textSecondary, marginBottom: spacing.xs }]}>{title}</Text>
                <Text style={[styles.value, { color: colors.primary }]}>{value}</Text>
            </View>
            {icon && (
                <View style={[styles.iconContainer, { backgroundColor: colors.background, padding: spacing.sm, borderRadius: borderRadius.round || 50 }]}>
                    {icon}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        flex: 1,
    },
    info: {
        flex: 1,
    },
    title: {
        fontSize: 12,
        fontWeight: '500',
    },
    value: {
        fontSize: 24,
        fontWeight: '700',
    },
    iconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    }
});
