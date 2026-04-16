import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard, StatusBadge, GlowingButton } from '../../components';
import { useDeliveryStore } from '../../store/useDeliveryStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../theme';
import api from '../../services/api';
import { ActivityIndicator } from 'react-native';

const TRACK_STEPS = [
    { status: 'Pending', label: 'Créé', icon: 'file-alt' },
    { status: 'Accepted', label: 'Accepté', icon: 'handshake' },
    { status: 'In Transit', label: 'En transit', icon: 'shipping-fast' },
    { status: 'Delivered', label: 'Livré', icon: 'check-circle' },
];

export const DeliveryDetailsScreen = ({ route, navigation }: any) => {
    const { deliveryId } = route.params || {};
    const { deliveries } = useDeliveryStore();
    const delivery = deliveries.find(d => d.id === deliveryId);
    const [loading, setLoading] = useState(!delivery); // Only load full screen if not in store

    const { user } = useAuthStore();
    const theme = useTheme();
    const { colors } = theme;

    useEffect(() => {
        if (deliveryId) {
            loadDelivery();
        }
    }, [deliveryId]);

    const loadDelivery = async (silent = false) => {
        if (!silent && !delivery) setLoading(true);
        try {
            const { data } = await api.get(`/deliveries/${deliveryId}`);
            const formatted = {
                id: data.id,
                clientId: data.client_id,
                transporterId: data.transporter_id,
                status: data.status,
                pickupStatus: data.pickup_status,
                from: data.origin,
                to: data.destination,
                pickupAddress: data.pickup_address,
                pickupPhone: data.pickup_phone,
                packageType: data.package_type,
                weight: data.weight,
                trackingCode: data.tracking_code,
                clientName: data.clientName,
                transporterName: data.transporterName,
                urgent: data.is_urgent === 1,
                insured: data.is_insured === 1,
                date: new Date(data.created_at).toLocaleDateString(),
                description: data.description,
                dimensions: data.dimensions,
                price: data.price,
                voyageId: data.voyage_id,
                currentLocation: (data.current_lat && data.current_lng) ? {
                    latitude: parseFloat(data.current_lat),
                    longitude: parseFloat(data.current_lng)
                } : null
            };
            
            // Sync with store
            const { setDeliveries: storeSet, deliveries: currentStore } = useDeliveryStore.getState();
            const exists = currentStore.find(d => d.id === data.id);
            if (exists) {
                useDeliveryStore.setState(state => ({
                    deliveries: state.deliveries.map(d => d.id === data.id ? { ...d, ...formatted } : d)
                }));
            } else {
                storeSet([...currentStore, formatted]);
            }
        } catch (err) {
            console.error('Err loading delivery detail:', err);
        } finally {
            if (!silent) setLoading(false);
        }
    };

    const isTransporter = user?.id === delivery?.transporterId;

    const [chatMessages, setChatMessages] = useState<any[]>([]);
    const [newMsg, setNewMsg] = useState('');
    const [tab, setTab] = useState<'track' | 'info' | 'chat'>('track');

    useEffect(() => {
        if (tab === 'chat') {
            fetchMessages();
            // Refresh every 5 seconds or could use socket
            const interval = setInterval(fetchMessages, 5000);
            return () => clearInterval(interval);
        } else if (tab === 'track' && delivery?.status === 'In Transit') {
            // Poll for location updates every 10 seconds (silent mode)
            const interval = setInterval(() => loadDelivery(true), 10000);
            return () => clearInterval(interval);
        }
    }, [tab, delivery?.status]);

    const fetchMessages = () => {
        if (!deliveryId) return;
        api.get(`/messages/${deliveryId}`)
            .then(res => setChatMessages(res.data))
            .catch(err => console.log('Fetch messages err:', err));
    };

    if (loading) {
        return (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    if (!delivery) {
        return (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
                <Text style={{ color: colors.textMuted }}>Expédition introuvable</Text>
            </View>
        );
    }

    const currentStepIdx = TRACK_STEPS.findIndex(s => s.status === delivery.status);

    const sendMessage = () => {
        if (!newMsg.trim()) return;

        const recipientId = isTransporter ? delivery.clientId : (delivery.transporterId || 'admin');

        api.post(`/messages/${deliveryId}`, {
            content: newMsg,
            recipient_id: recipientId
        }).then(res => {
            setChatMessages(msgs => [...msgs, res.data]);
            setNewMsg('');
        }).catch(err => {
            Alert.alert('Erreur', err.response?.data?.error || "Erreur d'envoi");
        });
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <LinearGradient
                colors={theme.isDarkMode ? ['#030B1A', '#0F1E35'] : ['#03234c', '#1E40AF']}
                style={styles.header}
            >
                <SafeAreaView edges={['top']}>
                    <View style={styles.headerRow}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                            <FontAwesome5 name="arrow-left" size={16} color="#fff" />
                        </TouchableOpacity>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.headerTitle}>{delivery.packageType || 'Expédition'}</Text>
                            <Text style={styles.headerSub}>{delivery.trackingCode}</Text>
                        </View>
                        <StatusBadge status={delivery.status} />
                    </View>

                    {/* Route */}
                    <View style={styles.routeRow}>
                        <View style={styles.routePoint}>
                            <View style={[styles.routeDot, { backgroundColor: '#00D4FF' }]} />
                            <Text style={styles.routeCity}>{delivery.from}</Text>
                        </View>
                        <View style={styles.routeLine}>
                            <FontAwesome5 name="plane" size={14} color="rgba(255,255,255,0.5)" />
                        </View>
                        <View style={styles.routePoint}>
                            <View style={[styles.routeDot, { backgroundColor: '#10B981' }]} />
                            <Text style={styles.routeCity}>{delivery.to}</Text>
                        </View>
                    </View>
                </SafeAreaView>
            </LinearGradient>

            {/* Tabs */}
            <View style={[styles.tabBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                {[['track', '🕒 Statut'], ['info', '📋 Infos'], ['chat', '💬 Chat']].map(([key, label]) => (
                    <TouchableOpacity
                        key={key}
                        style={[styles.tabBtn, tab === key && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
                        onPress={() => {
                            if (key === 'chat') {
                                navigation.navigate('Chat', {
                                    deliveryId,
                                    recipientId: isTransporter ? delivery.clientId : delivery.transporterId,
                                    name: isTransporter ? delivery.clientName : delivery.transporterName
                                });
                            } else {
                                setTab(key as any);
                            }
                        }}
                    >
                        <Text style={[theme.typography.subtitle, { color: tab === key ? colors.primary : colors.textMuted, fontSize: 13 }]}>
                            {label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <View style={{ flex: 1 }}>
                    {/* TRACKING TAB */}
                    {tab === 'track' && (
                        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                            <GlassCard>
                                <Text style={[theme.typography.h3, { color: colors.text, marginBottom: 16 }]}>
                                    Statut de l'expédition
                                </Text>

                                {isTransporter && delivery.status === 'Accepted' && (
                                    <View style={{ marginTop: 24 }}>
                                        <GlowingButton
                                            title="🚀 Commencer le voyage"
                                            onPress={() => {
                                                api.patch(`/deliveries/${deliveryId}/status`, { status: "In Transit" })
                                                    .then(() => {
                                                        const { updateStatus: storeUpdate } = useDeliveryStore.getState();
                                                        storeUpdate(deliveryId, 'In Transit');
                                                        loadDelivery();
                                                    });
                                            }}
                                            fullWidth
                                        />
                                        <Text style={[theme.typography.caption, { color: colors.textMuted, textAlign: 'center', marginTop: 8 }]}>
                                            L'activation notifiera le client du départ du colis.
                                        </Text>
                                    </View>
                                )}

                                {isTransporter && delivery.status === 'In Transit' && (
                                    <View style={{ marginTop: 24 }}>
                                        <GlowingButton
                                            title="🏁 Marquer comme livré"
                                            onPress={() => {
                                                api.patch(`/deliveries/${deliveryId}/status`, { status: "Delivered" })
                                                    .then(() => {
                                                        const { updateStatus: storeUpdate } = useDeliveryStore.getState();
                                                        storeUpdate(deliveryId, 'Delivered');
                                                        loadDelivery();
                                                    });
                                            }}
                                            variant="success"
                                            fullWidth
                                        />
                                    </View>
                                )}

                                <View style={{ marginTop: 20 }}>
                                    {TRACK_STEPS.map((step, i) => {
                                        const done = i <= currentStepIdx;
                                        const active = i === currentStepIdx;
                                        return (
                                            <View key={step.status} style={styles.trackStep}>
                                                <View style={styles.trackLeft}>
                                                    <View style={[
                                                        styles.trackDot,
                                                        done && { backgroundColor: active ? colors.primary : colors.success, borderColor: active ? colors.primary : colors.success },
                                                        !done && { backgroundColor: 'transparent', borderColor: colors.border }
                                                    ]}>
                                                        {done && <FontAwesome5 name={step.icon} size={11} color="#fff" />}
                                                    </View>
                                                    {i < TRACK_STEPS.length - 1 && (
                                                        <View style={[styles.trackLine, { backgroundColor: done && i < currentStepIdx ? colors.success : colors.border }]} />
                                                    )}
                                                </View>
                                                <View style={styles.trackRight}>
                                                    <Text style={[theme.typography.subtitle, {
                                                        color: active ? colors.primary : done ? colors.text : colors.textMuted,
                                                        fontWeight: active ? '800' : '600',
                                                    }]}>
                                                        {step.label}
                                                    </Text>
                                                    {active && (
                                                        <View style={[styles.activePill, { backgroundColor: colors.primaryGlow }]}>
                                                            <Text style={[theme.typography.caption, { color: colors.primary }]}>● En cours</Text>
                                                        </View>
                                                    )}
                                                </View>
                                            </View>
                                        );
                                    })}
                                </View>

                            </GlassCard>
                        </ScrollView>
                    )}

                    {/* INFO TAB */}
                    {tab === 'info' && (
                        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                            <GlassCard>
                                <Text style={[theme.typography.h3, { color: colors.text, marginBottom: 16 }]}>Détails</Text>
                                {[
                                    { label: 'Poids estimé', value: delivery.weight, icon: 'weight-hanging' },
                                    { label: 'Type', value: delivery.packageType, icon: 'box' },
                                    { label: 'Date création', value: delivery.date, icon: 'calendar' },
                                    { label: 'Transporteur', value: delivery.transporterName || 'Non assigné', icon: 'truck' },
                                    { label: 'Urgent', value: delivery.urgent ? 'Oui' : 'Non', icon: 'bolt' },
                                    { label: 'Assuré', value: delivery.insured ? 'Oui' : 'Non', icon: 'shield-alt' },
                                ].map(({ label, value, icon }) => (
                                    <View key={label} style={[styles.infoRow, { borderBottomColor: colors.border }]}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <FontAwesome5 name={icon} size={13} color={colors.primary} style={{ width: 18 }} />
                                            <Text style={[theme.typography.caption, { color: colors.textSecondary, marginLeft: 8 }]}>{label}</Text>
                                        </View>
                                        <Text style={[theme.typography.caption, { color: colors.text, fontWeight: '600' }]}>{value}</Text>
                                    </View>
                                ))}
                                {delivery.description && (
                                    <View style={{ marginTop: 12 }}>
                                        <Text style={[theme.typography.caption, { color: colors.textSecondary, marginBottom: 6 }]}>Description</Text>
                                        <Text style={[theme.typography.body, { color: colors.text }]}>{delivery.description || "Aucune description fournie"}</Text>
                                    </View>
                                )}
                            </GlassCard>
                        </ScrollView>
                    )}

                    {/* CHAT TAB */}
                    {tab === 'chat' && (
                        <View style={{ flex: 1 }}>
                            <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 16 }]} showsVerticalScrollIndicator={false}>
                                {chatMessages.length === 0 && (
                                    <View style={styles.emptyChat}>
                                        <FontAwesome5 name="comment-dots" size={36} color={colors.border} />
                                        <Text style={[theme.typography.caption, { color: colors.textMuted, marginTop: 10 }]}>
                                            Aucun message pour cette expédition
                                        </Text>
                                    </View>
                                )}
                                {chatMessages.map(msg => {
                                    const isMe = msg.sender_id === user?.id || msg.senderId === user?.id; // Allow map mapping to both API format and optimistically generated local message format if used
                                    return (
                                        <View key={msg.id} style={[styles.msgRow, isMe && styles.msgRowMe]}>
                                            <View style={[
                                                styles.msgBubble,
                                                isMe
                                                    ? { backgroundColor: colors.primary + '22', borderBottomRightRadius: 4 }
                                                    : { backgroundColor: colors.card, borderBottomLeftRadius: 4 }
                                            ]}>
                                                {!isMe && (
                                                    <Text style={[theme.typography.label, { color: colors.primary, fontSize: 10, marginBottom: 4 }]}>
                                                        {msg.sender_name || msg.senderName}
                                                    </Text>
                                                )}
                                                <Text style={[theme.typography.body, { color: colors.text }]}>{msg.content || msg.text}</Text>
                                                <Text style={[theme.typography.caption, { color: colors.textMuted, fontSize: 10, marginTop: 4, textAlign: isMe ? 'right' : 'left' }]}>
                                                    {new Date(msg.created_at || msg.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                                                </Text>
                                            </View>
                                        </View>
                                    );
                                })}
                            </ScrollView>
                            <View style={[styles.chatInput, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
                                {!delivery.transporterId && user?.role === 'client' ? (
                                    <Text style={{ color: colors.textMuted, fontStyle: 'italic', padding: 8 }}>
                                        Attendez qu'un transporteur accepte la livraison pour chatter.
                                    </Text>
                                ) : (
                                    <>
                                        <TextInput
                                            value={newMsg}
                                            onChangeText={setNewMsg}
                                            placeholder="Écrire un message..."
                                            placeholderTextColor={colors.textMuted}
                                            style={[styles.msgInput, { color: colors.text, backgroundColor: colors.card, borderColor: colors.border }]}
                                            multiline
                                        />
                                        <TouchableOpacity
                                            onPress={sendMessage}
                                            style={[styles.sendBtn, { backgroundColor: colors.primary }]}
                                            disabled={!newMsg.trim() || (!isTransporter && !delivery.transporterId)}
                                        >
                                            <FontAwesome5 name="paper-plane" size={15} color="#fff" />
                                        </TouchableOpacity>
                                    </>
                                )}
                            </View>
                        </View>
                    )}
                </View>
            </KeyboardAvoidingView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingHorizontal: 20, paddingBottom: 20 },
    headerRow: { flexDirection: 'row', alignItems: 'center', paddingTop: 8, marginBottom: 16 },
    backBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    headerTitle: { fontSize: 18, fontWeight: '700', color: '#fff' },
    headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.55)', marginTop: 1 },
    routeRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 14, padding: 12 },
    routePoint: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
    routeDot: { width: 10, height: 10, borderRadius: 5 },
    routeCity: { fontSize: 13, color: '#fff', fontWeight: '600', flex: 1 },
    routeLine: { alignItems: 'center', paddingHorizontal: 12 },
    tabBar: { flexDirection: 'row', borderBottomWidth: 1 },
    tabBtn: { flex: 1, paddingVertical: 12, alignItems: 'center' },
    content: { padding: 16, paddingBottom: 32 },
    trackStep: { flexDirection: 'row', marginBottom: 8 },
    trackLeft: { alignItems: 'center', width: 36, marginRight: 12 },
    trackDot: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
    trackLine: { flex: 1, width: 2, marginVertical: 4 },
    trackRight: { flex: 1, paddingBottom: 20, paddingTop: 4 },
    activePill: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20, marginTop: 4 },
    infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1 },
    msgRow: { marginBottom: 12 },
    msgRowMe: { alignItems: 'flex-end' },
    msgBubble: { maxWidth: '80%', padding: 12, borderRadius: 16 },
    emptyChat: { alignItems: 'center', padding: 40 },
    chatInput: { flexDirection: 'row', alignItems: 'flex-end', padding: 12, borderTopWidth: 1, gap: 10 },
    msgInput: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 10, fontSize: 14, maxHeight: 100 },
    sendBtn: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    coordCard: { marginTop: 24, padding: 16, borderRadius: 16, borderWidth: 1 },
    coordHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    coordRow: { flexDirection: 'row', gap: 20 },
    coordItem: { flex: 1 },
    coordLabel: { fontSize: 9, fontWeight: '800', letterSpacing: 1, marginBottom: 4 },
    coordVal: { fontSize: 13, fontWeight: '700', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
});
