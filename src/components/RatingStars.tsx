import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../theme';

interface Props {
    rating: number | null;
    size?: number;
}

export const RatingStars: React.FC<Props> = ({ rating, size = 14 }) => {
    const theme = useTheme();
    const { colors, typography, spacing } = theme;

    if (rating === null) {
        return <Text style={[styles.noRating, { color: colors.textSecondary }]}>Pas encore de note</Text>;
    }

    const stars = [];
    for (let i = 1; i <= 5; i++) {
        stars.push(
            <FontAwesome
                key={i}
                name={i <= rating ? 'star' : i - 0.5 <= rating ? 'star-half-o' : 'star-o'}
                size={size}
                color={colors.secondary}
                style={{ marginRight: 2 }}
            />
        );
    }

    return (
        <View style={styles.container}>
            {stars}
            <Text style={[styles.text, { color: colors.textSecondary, marginLeft: 6 }]}>
                {rating.toFixed(1)}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    text: {
        fontSize: 12,
        fontWeight: '700',
    },
    noRating: {
        fontSize: 12,
        fontStyle: 'italic',
    }
});
