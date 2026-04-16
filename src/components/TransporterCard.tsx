import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard } from './GlassCard';
import { useTheme } from '../theme';

interface Props {
    transporter: {
        id: string;
        name: string;
        rating: number;
        totalDeliveries?: number;
        vehicle?: string;
        routes?: string[];
        status?: string;
        verified?: boolean;
        avatar?: string;
        nextTrip?: string | null;
        vehicleCapacity?: string;
        minPricePerKg?: number;
    };
    onPress?: () => void;
}

export const TransporterCard: React.FC<Props> = ({ transporter, onPress }) => {
    const { colors, spacing, typography, isDarkMode } = useTheme();

    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.88} style={{ marginBottom: 12 }}>
            <GlassCard padding={0} glowing={transporter.status === 'active' && transporter.verified}>
                <View style={styles.inner}>
                    {/* Avatar + Info */}
                    <View style={styles.topRow}>
                        <View style={styles.avatarWrap}>
                            {transporter.avatar ? (
                                <Image source={{ uri: transporter.avatar }} style={styles.avatar} />
                            ) : (
                                <LinearGradient
                                    colors={isDarkMode ? ['#00D4FF', '#8B5CF6'] : ['#03234c', '#0EA5E9']}
                                    style={[styles.avatar, styles.avatarPlaceholder]}
                                >
                                    <FontAwesome5 name="user" size={22} color="#fff" />
                                </LinearGradient>
                            )}
                            {transporter.verified && (
                                <View style={[styles.verifiedBadge, { backgroundColor: colors.success }]}>
                                    <FontAwesome5 name="check" size={8} color="#fff" />
                                </View>
                            )}
                        </View>

                        <View style={styles.info}>
                            <View style={styles.nameRow}>
                                <Text style={[typography.h4, { color: colors.text }]} numberOfLines={1}>
                                    {transporter.name}
                                </Text>
                            </View>
                            {transporter.vehicle && (
                                <View style={styles.metaRow}>
                                    <FontAwesome5 name="truck" size={11} color={colors.primary} />
                                    <Text style={[typography.caption, { color: colors.textSecondary, marginLeft: 5 }]}>
                                        {transporter.vehicle}
                                    </Text>
                                </View>
                            )}
                            {transporter.vehicleCapacity && (
                                <View style={styles.metaRow}>
                                    <FontAwesome5 name="weight-hanging" size={11} color={colors.textMuted} />
                                    <Text style={[typography.caption, { color: colors.textMuted, marginLeft: 5 }]}>
                                        Cap: {transporter.vehicleCapacity}
                                    </Text>
                                </View>
                            )}
                            {transporter.minPricePerKg !== null && transporter.minPricePerKg !== undefined && (
                                <View style={styles.metaRow}>
                                    <FontAwesome5 name="euro-sign" size={11} color={colors.primary} />
                                    <Text style={[typography.caption, { color: colors.primary, marginLeft: 5, fontWeight: '700' }]}>
                                        À partir de {transporter.minPricePerKg}€ / kg
                                    </Text>
                                </View>
                            )}
                        </View>

                        {/* Rating */}
                        <View style={[styles.ratingBox, { backgroundColor: isDarkMode ? 'rgba(251, 191, 36, 0.15)' : '#FEF3C7' }]}>
                            <FontAwesome5 name="star" size={12} color="#F59E0B" solid />
                            <Text style={[typography.caption, { color: '#D97706', fontWeight: '800', marginLeft: 3 }]}>
                                {transporter.rating}
                            </Text>
                        </View>
                    </View>

                    {/* Routes */}
                    {transporter.routes && transporter.routes.length > 0 && (
                        <View style={[styles.routesSection, { borderTopColor: colors.border }]}>
                            {transporter.routes.slice(0, 2).map((route, i) => (
                                <View key={i} style={[styles.routeChip, { backgroundColor: isDarkMode ? 'rgba(0, 212, 255, 0.08)' : 'rgba(3, 35, 76, 0.06)' }]}>
                                    <FontAwesome5 name="route" size={9} color={colors.primary} />
                                    <Text style={[typography.caption, { color: colors.primary, marginLeft: 4, fontSize: 11 }]}>
                                        {route}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    )}

                    {/* Footer stats */}
                    <View style={[styles.footer, { borderTopColor: colors.border }]}>
                        <View style={styles.stat}>
                            <Text style={[typography.h3, { color: colors.primary }]}>{transporter.totalDeliveries || 0}</Text>
                            <Text style={[typography.label, { color: colors.textMuted, fontSize: 10 }]}>Livraisons</Text>
                        </View>
                        {transporter.nextTrip && (
                            <View style={styles.stat}>
                                <Text style={[typography.caption, { color: colors.success, fontWeight: '700' }]}>
                                    {transporter.nextTrip}
                                </Text>
                                <Text style={[typography.label, { color: colors.textMuted, fontSize: 10 }]}>Prochain voyage</Text>
                            </View>
                        )}
                        <View style={[styles.contactBtn, { backgroundColor: colors.primary + '18', borderRadius: 8 }]}>
                            <FontAwesome5 name="comment" size={13} color={colors.primary} />
                            <Text style={[typography.caption, { color: colors.primary, fontWeight: '700', marginLeft: 4 }]}>
                                Contact
                            </Text>
                        </View>
                    </View>
                </View>
            </GlassCard>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    inner: {
        padding: 16,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    avatarWrap: {
        position: 'relative',
        marginRight: 12,
    },
    avatar: {
        width: 52,
        height: 52,
        borderRadius: 16,
    },
    avatarPlaceholder: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    verifiedBadge: {
        position: 'absolute',
        bottom: -2,
        right: -2,
        width: 16,
        height: 16,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    info: {
        flex: 1,
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 3,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 3,
    },
    ratingBox: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    routesSection: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        paddingTop: 10,
        borderTopWidth: 1,
        marginBottom: 10,
    },
    routeChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderTopWidth: 1,
        paddingTop: 10,
        marginTop: 4,
    },
    stat: {
        alignItems: 'center',
    },
    contactBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
});
