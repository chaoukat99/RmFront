import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard } from './GlassCard';
import { StatusBadge } from './StatusBadge';
import { useTheme } from '../theme';

interface Props {
    delivery: {
        id: string;
        from: string;
        to: string;
        status: string;
        weight?: string;
        price?: number;
        date?: string;
        trackingCode?: string;
        packageType?: string;
        urgent?: boolean;
        clientName?: string;
        transporterName?: string;
        pickupStatus?: string;
    };
    onPress?: () => void;
    compact?: boolean;
}

export const ShipmentCard: React.FC<Props> = ({ delivery, onPress, compact = false }) => {
    const { colors, spacing, typography, borderRadius, isDarkMode } = useTheme();

    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.88} style={styles.touch}>
            <GlassCard glowing={delivery.status === 'In Transit'} padding={0}>
                {/* Top color stripe */}
                <LinearGradient
                    colors={
                        delivery.status === 'Delivered' ? ['#10B981', '#059669'] :
                            delivery.status === 'In Transit' ? (isDarkMode ? ['#00D4FF', '#8B5CF6'] : ['#0EA5E9', '#6366F1']) :
                                delivery.status === 'Pending' ? ['#F59E0B', '#D97706'] :
                                    delivery.status === 'Accepted' ? ['#10B981', '#0EA5E9'] :
                                        ['#6B7280', '#4B5563']
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{ height: 3, borderTopLeftRadius: 20, borderTopRightRadius: 20 }}
                />

                <View style={{ padding: spacing.md }}>
                    {/* Header row */}
                    <View style={styles.row}>
                        <View style={styles.routeSection}>
                            <View style={styles.cityRow}>
                                <FontAwesome5 name="map-marker-alt" size={11} color={colors.primary} />
                                <Text style={[typography.caption, { color: colors.textSecondary, marginLeft: 4 }]} numberOfLines={1}>
                                    {delivery.from}
                                </Text>
                            </View>
                            <View style={styles.arrowRow}>
                                <View style={[styles.line, { backgroundColor: colors.border }]} />
                                <FontAwesome5 name="plane" size={11} color={colors.primary} style={{ marginHorizontal: 4 }} />
                                <View style={[styles.line, { backgroundColor: colors.border }]} />
                            </View>
                            <View style={styles.cityRow}>
                                <FontAwesome5 name="flag-checkered" size={11} color={colors.success} />
                                <Text style={[typography.caption, { color: colors.textSecondary, marginLeft: 4 }]} numberOfLines={1}>
                                    {delivery.to}
                                </Text>
                            </View>
                        </View>
                        <View style={styles.rightSection}>
                            <StatusBadge status={delivery.status} size="sm" />
                            {delivery.status === 'In Transit' && (
                                <View style={[styles.liveIndicator, { backgroundColor: colors.primaryGlow }]}>
                                    <View style={[styles.liveDot, { backgroundColor: colors.primary }]} />
                                    <Text style={[typography.label, { color: colors.primary, fontSize: 8 }]}>SUIVI EN DIRECT</Text>
                                </View>
                            )}
                            {delivery.urgent && (
                                <View style={[styles.urgentBadge, { backgroundColor: colors.dangerBg }]}>
                                    <Text style={[typography.label, { color: colors.danger, fontSize: 9 }]}>URGENT</Text>
                                </View>
                            )}
                        </View>
                    </View>

                    {delivery.pickupStatus === 'pending' && delivery.status !== 'Delivered' && (
                        <View style={[styles.pickupNote, { backgroundColor: colors.warning + '12', borderColor: colors.warning + '30' }]}>
                            <FontAwesome5 name="truck-pickup" size={10} color={colors.warning} />
                            <Text style={[typography.caption, { color: colors.warning, marginLeft: 6, fontWeight: '700' }]}>
                                En attente de ramassage
                            </Text>
                        </View>
                    )}

                    {!compact && (
                        <>
                            <View style={[styles.divider, { backgroundColor: colors.border }]} />
                            <View style={styles.metaRow}>
                                {delivery.weight && (
                                    <View style={styles.metaItem}>
                                        <FontAwesome5 name="weight-hanging" size={11} color={colors.textMuted} />
                                        <Text style={[typography.caption, { color: colors.textMuted, marginLeft: 4 }]}>
                                            {delivery.weight}
                                        </Text>
                                    </View>
                                )}
                                {delivery.packageType && (
                                    <View style={styles.metaItem}>
                                        <FontAwesome5 name="box" size={11} color={colors.textMuted} />
                                        <Text style={[typography.caption, { color: colors.textMuted, marginLeft: 4 }]}>
                                            {delivery.packageType}
                                        </Text>
                                    </View>
                                )}
                                {delivery.date && (
                                    <View style={styles.metaItem}>
                                        <FontAwesome5 name="calendar" size={11} color={colors.textMuted} />
                                        <Text style={[typography.caption, { color: colors.textMuted, marginLeft: 4 }]}>
                                            {delivery.date}
                                        </Text>
                                    </View>
                                )}
                            </View>
                            
                            <View style={[styles.footerRow, { marginTop: 4 }]}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                                    {delivery.transporterName && (
                                        <View style={styles.transTag}>
                                            <FontAwesome5 name="truck" size={9} color={colors.primary} />
                                            <Text style={[typography.label, { color: colors.primary, fontSize: 10, marginLeft: 5 }]}>
                                                {delivery.transporterName}
                                            </Text>
                                        </View>
                                    )}
                                    {delivery.voyageId && (
                                        <View style={[styles.transTag, { backgroundColor: colors.success + '15' }]}>
                                            <FontAwesome5 name="globe-africa" size={9} color={colors.success} />
                                            <Text style={[typography.label, { color: colors.success, fontSize: 10, marginLeft: 5 }]}>
                                                RÉSERVATION VOYAGE
                                            </Text>
                                        </View>
                                    )}
                                </View>
                                {delivery.trackingCode && (
                                    <Text style={[typography.label, { color: colors.textMuted, fontSize: 10 }]}>
                                        {delivery.trackingCode}
                                    </Text>
                                )}
                            </View>
                        </>
                    )}
                </View>
            </GlassCard>
        </TouchableOpacity>
    );
};

// Legacy alias
export const DeliveryCard = ShipmentCard;

const styles = StyleSheet.create({
    touch: {
        marginBottom: 12,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    routeSection: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 8,
    },
    cityRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexShrink: 1,
    },
    arrowRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 8,
        flex: 1,
    },
    line: {
        flex: 1,
        height: 1,
        opacity: 0.5,
    },
    rightSection: {
        alignItems: 'flex-end',
        gap: 4,
    },
    urgentBadge: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        marginTop: 4,
    },
    divider: {
        height: 1,
        marginVertical: 10,
    },
    metaRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 8,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    footerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    pickupNote: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        borderWidth: 1,
        marginTop: 10,
    },
    liveIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 6,
        paddingVertical: 3,
        borderRadius: 6,
        gap: 4,
        marginTop: 4,
    },
    liveDot: {
        width: 5,
        height: 5,
        borderRadius: 2.5,
    },
    transTag: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        backgroundColor: 'rgba(255,255,255,0.05)',
    }
});
