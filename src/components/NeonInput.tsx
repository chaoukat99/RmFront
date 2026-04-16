import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useTheme } from '../theme';

interface Props {
    label?: string;
    value: string;
    onChangeText: (v: string) => void;
    placeholder?: string;
    secureTextEntry?: boolean;
    keyboardType?: any;
    autoCapitalize?: any;
    multiline?: boolean;
    numberOfLines?: number;
    icon?: string;
    error?: string;
    editable?: boolean;
}

export const NeonInput: React.FC<Props> = ({
    label, value, onChangeText, placeholder, secureTextEntry,
    keyboardType, autoCapitalize, multiline, numberOfLines, icon, error, editable = true,
}) => {
    const { colors, borderRadius, typography, spacing, isDarkMode } = useTheme();
    const [focused, setFocused] = useState(false);
    const [showPass, setShowPass] = useState(false);

    const borderColor = error
        ? colors.danger
        : focused
            ? colors.primary
            : colors.border;

    const shadowStyle = focused ? {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.35,
        shadowRadius: 10,
        elevation: 5,
    } : {};

    return (
        <View style={styles.wrapper}>
            {label && (
                <Text style={[
                    typography.caption,
                    { color: focused ? colors.primary : colors.textSecondary, marginBottom: 6 }
                ]}>
                    {label}
                </Text>
            )}
            <View style={[
                styles.inputContainer,
                {
                    borderColor,
                    borderRadius: borderRadius.md,
                    backgroundColor: isDarkMode
                        ? (focused ? 'rgba(0, 212, 255, 0.05)' : 'rgba(17, 24, 39, 0.8)')
                        : (focused ? 'rgba(3, 35, 76, 0.04)' : '#FFFFFF'),
                    borderWidth: focused ? 1.5 : 1,
                    ...shadowStyle,
                }
            ]}>
                {icon && (
                    <View style={styles.iconLeft}>
                        <FontAwesome5
                            name={icon}
                            size={15}
                            color={focused ? colors.primary : colors.textMuted}
                        />
                    </View>
                )}
                <TextInput
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={colors.textMuted}
                    secureTextEntry={secureTextEntry && !showPass}
                    keyboardType={keyboardType}
                    autoCapitalize={autoCapitalize || 'sentences'}
                    multiline={multiline}
                    numberOfLines={numberOfLines}
                    editable={editable}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    style={[
                        styles.input,
                        typography.body,
                        {
                            color: colors.text,
                            paddingLeft: icon ? 0 : spacing.md,
                            paddingRight: secureTextEntry ? 44 : spacing.md,
                            paddingVertical: spacing.sm + 2,
                            minHeight: multiline ? 80 : undefined,
                            textAlignVertical: multiline ? 'top' : 'center',
                        }
                    ]}
                />
                {secureTextEntry && (
                    <TouchableOpacity
                        style={styles.iconRight}
                        onPress={() => setShowPass(!showPass)}
                    >
                        <FontAwesome5
                            name={showPass ? 'eye-slash' : 'eye'}
                            size={15}
                            color={colors.textMuted}
                        />
                    </TouchableOpacity>
                )}
            </View>
            {error && (
                <Text style={[typography.caption, { color: colors.danger, marginTop: 4 }]}>
                    {error}
                </Text>
            )}
        </View>
    );
};

// Legacy alias
export const CustomInput = NeonInput;

const styles = StyleSheet.create({
    wrapper: {
        marginBottom: 16,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        overflow: 'hidden',
    },
    iconLeft: {
        paddingHorizontal: 12,
    },
    iconRight: {
        position: 'absolute',
        right: 14,
        padding: 4,
    },
    input: {
        flex: 1,
    },
});
