import React from 'react';
import { View, StyleSheet, Text, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { useTheme } from '../theme';

export const ChartsOverview = () => {
    const { colors, spacing, borderRadius, typography, shadows } = useTheme();
    const screenWidth = Dimensions.get('window').width - spacing.md * 2;

    const data = {
        labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
        datasets: [
            {
                data: [12, 19, 15, 25, 32, 28, 40],
                color: (opacity = 1) => colors.primary,
                strokeWidth: 3
            }
        ]
    };

    const chartConfig = {
        backgroundGradientFrom: colors.surface,
        backgroundGradientTo: colors.surface,
        color: (opacity = 1) => colors.primary,
        labelColor: (opacity = 1) => colors.textSecondary,
        strokeWidth: 2,
        barPercentage: 0.5,
        useShadowColorFromDataset: false,
        propsForDots: {
            r: '6',
            strokeWidth: '2',
            stroke: colors.primary
        }
    };

    return (
        <View style={[styles.container, { marginBottom: spacing.lg }]}>
            <Text style={[styles.title, { color: colors.text, marginLeft: spacing.xs, marginBottom: spacing.sm }]}>
                Activité hebdomadaire
            </Text>
            <View style={[styles.chartWrapper, {
                backgroundColor: colors.surface,
                borderRadius: borderRadius.lg,
                paddingVertical: spacing.md,
                ...shadows.md
            }]}>
                <LineChart
                    data={data}
                    width={screenWidth}
                    height={200}
                    chartConfig={chartConfig}
                    bezier
                    style={{ borderRadius: borderRadius.lg }}
                    withDots={true}
                    withInnerLines={true}
                    segments={4}
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
    },
    chartWrapper: {
        overflow: 'hidden',
        alignItems: 'center',
    },
});
