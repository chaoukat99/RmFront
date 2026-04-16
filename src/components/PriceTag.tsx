import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme';

interface Props {
    price: number;
}

export const PriceTag: React.FC<Props> = ({ price }) => {
    const { colors, borderRadius, spacing, typography } = useTheme();

    return (
        <View style={[styles.container, {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: borderRadius.md,
            paddingHorizontal: spacing.sm,
            paddingVertical: spacing.xs,
        }]}>
            <Text style={[styles.price, { color: colors.primary }]}>€{price}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        borderWidth: 1,
    },
    price: {
        fontSize: 15,
        fontWeight: 'bold',
    },
});
