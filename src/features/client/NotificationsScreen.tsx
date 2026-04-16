import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard } from '../../components';
import api from '../../services/api';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../theme';

const NOTIF_ICONS: Record<string, { icon: string; color: string }> = {
    shipment_accepted: { icon: 'handshake', color: '#10B981' },
    in_transit: { icon: 'shipping-fast', color: '#8B5CF6' },
    delivered: { icon: 'check-circle', color: '#10B981' },
    message: { icon: 'comment', color: '#00D4FF' },
    default: { icon: 'bell', color: '#F59E0B' },
};

export const NotificationsScreen = () => {
    const [notifications, setNotifications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuthStore();
    const theme = useTheme();
    const { colors } = theme;

    useEffect(() => {
        api.get('/notifications').then(res => {
            setNotifications(res.data.map((n: any) => ({
                id: n.id,
                type: n.type,
                title: n.title,
                body: n.message,
                read: n.is_read === 1,
                timestamp: n.created_at
            })));
            setLoading(false);
        }).catch(err => {
            console.error('Error fetching notifications:', err);
            setLoading(false);
        });
    }, []);

    const markAllRead = () => {
        setNotifications(n => n.map(item => ({ ...item, read: true })));
    };

    const unreadCount = notifications.filter(n => !n.read).length;

    const formatTime = (ts: string) => {
        const d = new Date(ts);
        return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <LinearGradient
                colors={theme.isDarkMode ? ['#030B1A', '#0F1E35'] : ['#03234c', '#1E40AF']}
                style={styles.header}
            >
                <SafeAreaView edges={['top']}>
                    <View style={styles.headerRow}>
                        <View>
                            <Text style={styles.title}>Notifications</Text>
                            {unreadCount > 0 && (
                                <Text style={styles.subtitle}>{unreadCount} non lue(s)</Text>
                            )}
                        </View>
                        {unreadCount > 0 && (
                            <TouchableOpacity onPress={markAllRead} style={styles.markBtn}>
                                <FontAwesome5 name="check-double" size={13} color="rgba(255,255,255,0.7)" />
                                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, marginLeft: 5 }}>Tout lire</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </SafeAreaView>
            </LinearGradient>

            <FlatList
                data={notifications}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => {
                    const iconCfg = NOTIF_ICONS[item.type] || NOTIF_ICONS.default;
                    return (
                        <TouchableOpacity
                            style={styles.notifTouch}
                            onPress={() => setNotifications(n => n.map(x => x.id === item.id ? { ...x, read: true } : x))}
                            activeOpacity={0.85}
                        >
                            <GlassCard
                                padding={16}
                                glowing={!item.read}
                                style={{ borderLeftWidth: 3, borderLeftColor: item.read ? colors.border : iconCfg.color }}
                            >
                                <View style={styles.notifRow}>
                                    <View style={[styles.iconBox, { backgroundColor: iconCfg.color + '20' }]}>
                                        <FontAwesome5 name={iconCfg.icon} size={16} color={iconCfg.color} />
                                    </View>
                                    <View style={styles.notifContent}>
                                        <View style={styles.notifHeader}>
                                            <Text style={[theme.typography.subtitle, { color: colors.text, flex: 1 }]} numberOfLines={1}>
                                                {item.title}
                                            </Text>
                                            {!item.read && (
                                                <View style={[styles.unreadDot, { backgroundColor: iconCfg.color }]} />
                                            )}
                                        </View>
                                        <Text style={[theme.typography.caption, { color: colors.textSecondary, marginTop: 3 }]} numberOfLines={2}>
                                            {item.body}
                                        </Text>
                                        <Text style={[theme.typography.caption, { color: colors.textMuted, marginTop: 6, fontSize: 11 }]}>
                                            {formatTime(item.timestamp)}
                                        </Text>
                                    </View>
                                </View>
                            </GlassCard>
                        </TouchableOpacity>
                    );
                }}
                ListEmptyComponent={
                    <View style={styles.empty}>
                        <FontAwesome5 name="bell-slash" size={48} color={colors.border} />
                        <Text style={[theme.typography.body, { color: colors.textMuted, marginTop: 12 }]}>
                            Aucune notification
                        </Text>
                    </View>
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingHorizontal: 20, paddingBottom: 20 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', paddingTop: 8 },
    title: { fontSize: 22, fontWeight: '800', color: '#fff' },
    subtitle: { fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
    markBtn: { flexDirection: 'row', alignItems: 'center', paddingBottom: 4 },
    list: { padding: 16, paddingBottom: 100 },
    notifTouch: { marginBottom: 12 },
    notifRow: { flexDirection: 'row', alignItems: 'flex-start' },
    iconBox: {
        width: 44, height: 44, borderRadius: 14,
        alignItems: 'center', justifyContent: 'center', marginRight: 12,
    },
    notifContent: { flex: 1 },
    notifHeader: { flexDirection: 'row', alignItems: 'center' },
    unreadDot: {
        width: 8, height: 8, borderRadius: 4, marginLeft: 8,
    },
    empty: { alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
});
