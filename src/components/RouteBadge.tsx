import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useTheme } from '../theme';

interface Props {
    from?: string;
    to?: string;
    route?: string;
}

export const RouteBadge: React.FC<Props> = ({ from, to, route }) => {
    const theme = useTheme();
    const { colors, borderRadius, spacing, typography } = theme;

    const displayRoute = route || (from && to ? `${from} → ${to}` : 'Route');

    return (
        <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.text, { color: colors.textSecondary }]}>{displayRoute}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 10,
        borderWidth: 1,
        alignSelf: 'flex-start',
    },
    text: {
        fontSize: 11,
        fontWeight: '700',
    },
});
