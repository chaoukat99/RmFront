import React from 'react';
import {
    TouchableOpacity, Text, StyleSheet, ActivityIndicator, View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../theme';

interface Props {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'success';
    isLoading?: boolean;
    disabled?: boolean;
    size?: 'sm' | 'md' | 'lg';
    icon?: React.ReactNode;
    fullWidth?: boolean;
}

export const GlowingButton: React.FC<Props> = ({
    title, onPress, variant = 'primary', isLoading, disabled,
    size = 'md', icon, fullWidth = true,
}) => {
    const { colors, borderRadius, spacing, typography } = useTheme();

    const sizeMap = {
        sm: { paddingVertical: spacing.xs + 2, paddingHorizontal: spacing.md, fontSize: 13 },
        md: { paddingVertical: spacing.sm + 4, paddingHorizontal: spacing.lg, fontSize: 15 },
        lg: { paddingVertical: spacing.md, paddingHorizontal: spacing.xl, fontSize: 17 },
    };

    const sz = sizeMap[size];

    if (variant === 'primary') {
        return (
            <TouchableOpacity
                onPress={onPress}
                disabled={disabled || isLoading}
                activeOpacity={0.85}
                style={[styles.wrapper, { opacity: disabled ? 0.55 : 1 }, fullWidth && { width: '100%' }]}
            >
                <LinearGradient
                    colors={colors.gradientAccent}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[
                        styles.gradient,
                        { borderRadius: borderRadius.md, paddingVertical: sz.paddingVertical, paddingHorizontal: sz.paddingHorizontal },
                        { shadowColor: colors.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.45, shadowRadius: 16, elevation: 10 },
                    ]}
                >
                    {isLoading ? (
                        <ActivityIndicator color="#fff" size="small" />
                    ) : (
                        <View style={styles.content}>
                            {icon && <View style={styles.icon}>{icon}</View>}
                            <Text style={[typography.subtitle, { color: '#fff', fontSize: sz.fontSize }]}>{title}</Text>
                        </View>
                    )}
                </LinearGradient>
            </TouchableOpacity>
        );
    }

    const styleMap: Record<string, any> = {
        secondary: {
            bg: colors.secondary + '22',
            border: colors.secondary,
            text: colors.secondary,
        },
        outline: {
            bg: 'transparent',
            border: colors.primary,
            text: colors.primary,
        },
        danger: {
            bg: colors.dangerBg,
            border: colors.danger,
            text: colors.danger,
        },
        ghost: {
            bg: 'transparent',
            border: 'transparent',
            text: colors.textSecondary,
        },
        success: {
            bg: colors.successBg,
            border: colors.success,
            text: colors.success,
        },
    };

    const style = styleMap[variant] || styleMap.outline;

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={disabled || isLoading}
            activeOpacity={0.75}
            style={[
                styles.base,
                {
                    backgroundColor: style.bg,
                    borderColor: style.border,
                    borderWidth: variant === 'ghost' ? 0 : 1.5,
                    borderRadius: borderRadius.md,
                    paddingVertical: sz.paddingVertical,
                    paddingHorizontal: sz.paddingHorizontal,
                    opacity: disabled ? 0.55 : 1,
                },
                fullWidth && { width: '100%' },
            ]}
        >
            {isLoading ? (
                <ActivityIndicator color={style.text} size="small" />
            ) : (
                <View style={styles.content}>
                    {icon && <View style={styles.icon}>{icon}</View>}
                    <Text style={[typography.subtitle, { color: style.text, fontSize: sz.fontSize }]}>{title}</Text>
                </View>
            )}
        </TouchableOpacity>
    );
};

// Legacy alias
export const CustomButton = GlowingButton;

const styles = StyleSheet.create({
    wrapper: {},
    gradient: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    base: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    icon: {
        marginRight: 8,
    },
});
