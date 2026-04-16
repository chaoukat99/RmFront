import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useTheme } from '../theme';

export const ChatbotFAB = ({ onPress }: { onPress: () => void }) => {
    const { colors, shadows, spacing } = useTheme();

    return (
        <TouchableOpacity
            style={[styles.fab, {
                backgroundColor: colors.primary,
                right: spacing.lg,
                ...shadows.lg
            }]}
            onPress={onPress}
            activeOpacity={0.8}
        >
            <FontAwesome5 name="robot" size={24} color={colors.surface} />
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    fab: {
        position: 'absolute',
        bottom: 90,
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
    }
});
