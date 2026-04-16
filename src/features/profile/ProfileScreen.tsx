import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Switch, ActivityIndicator, Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard, DashboardStatCard, LegalFooter } from '../../components';
import { useAuthStore } from '../../store/useAuthStore';
import { useThemeStore } from '../../store/useThemeStore';
import { useTheme } from '../../theme';
import api from '../../services/api';

const MiniBarChart = ({ data, color }: { data: { month: string; value: number }[]; color: string }) => {
    const theme = useTheme();
    const { colors } = theme;
    
    if (!data || data.length === 0) {
        return (
            <View style={{ height: 60, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 10, color: colors.textMuted }}>Pas de données</Text>
            </View>
        );
    }

    const max = Math.max(...data.map(d => d.value), 1);
    return (
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 60 }}>
            {data.map(d => (
                <View key={d.month} style={{ alignItems: 'center', flex: 1 }}>
                    <View style={{
                        height: Math.max((d.value / max) * 52, 4),
                        backgroundColor: color,
                        borderRadius: 4,
                        width: 16,
                        marginBottom: 4,
                        opacity: 0.85,
                    }} />
                    <Text style={{ fontSize: 9, color: colors.textMuted }}>{d.month}</Text>
                </View>
            ))}
        </View>
    );
};

const ROLE_COLORS: Record<string, string> = {
    client: '#00D4FF',
    transporter: '#A78BFA',
    admin: '#FBBF24',
};

const ROLE_LABELS: Record<string, string> = {
    client: 'Client',
    transporter: 'Transporteur',
    admin: 'Administrateur',
};

const MENU_ITEMS = [
    { id: 'edit', icon: 'user-edit', label: 'Modifier le profil', route: 'EditProfile' },
    { id: 'docs', icon: 'file-invoice', label: 'Dossier & Documents', role: 'transporter', route: 'Subscription' },
    { id: 'notifications', icon: 'bell', label: 'Notifications & Emails', route: 'NotificationPrefs' },
    { id: 'export', icon: 'download', label: 'Mes données (Portabilité)', route: 'DataExport' },
    { id: 'security', icon: 'shield-alt', label: 'Sécurité & Confidentialité', route: 'Privacy' },
    { id: 'cgu', icon: 'file-signature', label: 'Conditions Générales (CGU)', route: 'Terms' },
    { id: 'legal', icon: 'balance-scale', label: 'Mentions Légales', route: 'LegalNotice' },
    { id: 'support', icon: 'headset', label: 'Signaler un problème', route: 'ReportProblem' },
];

import { useNavigation } from '@react-navigation/native';

export const ProfileScreen = () => {
    const navigation = useNavigation<any>();
    const { user, logout } = useAuthStore();
    const { isDarkMode, toggleTheme } = useThemeStore();
    const theme = useTheme();
    const { colors } = theme;

    const [tab, setTab] = useState<'profile' | 'dashboard'>('profile');
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (tab === 'dashboard') {
            loadStats();
        }
    }, [tab]);

    const loadStats = async () => {
        setLoading(true);
        try {
            const res = await api.get('/auth/stats');
            setStats(res.data);
        } catch (err) {
            console.error('Load personal stats err:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeactivate = () => {
        Alert.alert(
            'Désactiver le compte',
            'Êtes-vous sûr ? Votre profil ne sera plus visible, mais vous pourrez le réactiver plus tard en contactant le support.',
            [
                { text: 'Annuler', style: 'cancel' },
                { 
                    text: 'Désactiver', 
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await api.patch('/auth/deactivate');
                            logout();
                        } catch (err) {
                            Alert.alert('Erreur', 'Impossible de désactiver le compte.');
                        }
                    }
                }
            ]
        );
    };

    const handleDeleteAccount = () => {
        Alert.alert(
            '⚠️ SUPPRESSION DÉFINITIVE',
            'Cette action est irréversible. Toutes vos données (historique, documents, messages) seront définitivement effacées conformément à la conformité CNDP. Voulez-vous continuer ?',
            [
                { text: 'Annuler', style: 'cancel' },
                { 
                    text: 'SUPPRIMER', 
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await api.delete('/auth/account');
                            logout();
                        } catch (err) {
                            Alert.alert('Erreur', 'Impossible de supprimer le compte.');
                        }
                    }
                }
            ]
        );
    };

    const roleColor = ROLE_COLORS[user?.role || 'client'] || '#00D4FF';

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Hero header */}
            <LinearGradient
                colors={theme.isDarkMode ? ['#030B1A', '#0F1E35', '#1A2A4A'] : ['#03234c', '#1E40AF', '#2563EB']}
                start={{ x: 0.1, y: 0 }}
                end={{ x: 0.9, y: 1 }}
                style={styles.header}
            >
                <SafeAreaView edges={['top']}>
                    <View style={styles.profileSection}>
                        {/* Avatar */}
                        <View style={styles.avatarWrap}>
                            {user?.avatar ? (
                                <Image source={{ uri: user.avatar }} style={styles.avatar} />
                            ) : (
                                <LinearGradient colors={['#00D4FF', '#8B5CF6']} style={[styles.avatar, { alignItems: 'center', justifyContent: 'center' }]}>
                                    <Text style={{ fontSize: 28, fontWeight: '800', color: '#fff' }}>
                                        {user?.name?.[0] || 'U'}
                                    </Text>
                                </LinearGradient>
                            )}
                            <View style={[styles.roleBadge, { backgroundColor: roleColor }]}>
                                <FontAwesome5 name={user?.role === 'transporter' ? 'truck' : user?.role === 'admin' ? 'shield-alt' : 'user'} size={9} color="#fff" />
                            </View>
                        </View>

                        <Text style={styles.profileName}>{user?.name || 'Utilisateur'}</Text>
                        <View style={[styles.roleTag, { backgroundColor: roleColor + '30', borderColor: roleColor + '60' }]}>
                            <Text style={[{ color: roleColor, fontSize: 12, fontWeight: '700', letterSpacing: 0.5 }]}>
                                {ROLE_LABELS[user?.role || 'client']}
                            </Text>
                        </View>
                        {user?.email && (
                            <Text style={styles.profileEmail}>{user.email}</Text>
                        )}

                        {/* Subscription Status for Transporters */}
                        {user?.role === 'transporter' && (
                            <View style={{ alignItems: 'center' }}>
                                <View style={[styles.subscriptionBadge, { 
                                    backgroundColor: user.subscription_status === 'active' ? '#10B981' : user.subscription_status === 'pending' ? '#F59E0B' : '#6B7280'
                                }]}>
                                    <FontAwesome5 
                                        name={user.subscription_status === 'active' ? 'gem' : user.subscription_status === 'pending' ? 'clock' : 'ghost'} 
                                        size={10} color="#fff" 
                                    />
                                    <Text style={styles.subscriptionText}>
                                        {user.subscription_status === 'active' ? 'Premium (Illimité)' : user.subscription_status === 'pending' ? 'En attente' : 'Standard (Limité)'}
                                    </Text>
                                </View>
                                
                                {(!user.subscription_status || user.subscription_status === 'none') && (
                                    <TouchableOpacity 
                                        style={styles.upgradeBtn}
                                        onPress={() => navigation.navigate('Subscription')}
                                    >
                                        <LinearGradient colors={['#F59E0B', '#D97706']} style={styles.upgradeGradient}>
                                            <FontAwesome5 name="rocket" size={10} color="#fff" />
                                            <Text style={styles.upgradeText}>Passer au Premium</Text>
                                        </LinearGradient>
                                    </TouchableOpacity>
                                )}
                            </View>
                        )}
                    </View>

                    {/* Tab switch */}
                    <View style={styles.tabSwitch}>
                        <TouchableOpacity
                            style={[styles.switchBtn, tab === 'profile' && { backgroundColor: 'rgba(255,255,255,0.25)' }]}
                            onPress={() => setTab('profile')}
                        >
                            <Text style={[{ color: '#fff', fontWeight: '600', fontSize: 13 }]}>Profil</Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity
                            style={[styles.switchBtn, tab === 'dashboard' && { backgroundColor: 'rgba(255,255,255,0.25)' }]}
                            onPress={() => setTab('dashboard')}
                        >
                            <Text style={[{ color: '#fff', fontWeight: '600', fontSize: 13 }]}>Dashboard</Text>
                        </TouchableOpacity>
                    </View>
                </SafeAreaView>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* PROFILE TAB */}
                {tab === 'profile' && (
                    <>
                        <GlassCard style={{ marginBottom: 12 }}>
                            <Text style={[theme.typography.h4, { color: colors.text, marginBottom: 12 }]}>Informations</Text>
                            {[
                                { icon: 'user', label: 'Nom', value: user?.name },
                                { icon: 'envelope', label: 'Email', value: user?.email },
                                { icon: 'phone', label: 'Téléphone', value: user?.phone || '+212 6 __ __ __ __' },
                                { icon: 'map-marker-alt', label: 'Adresse', value: user?.address || 'Non renseignée' },
                                user?.role === 'transporter' ? { 
                                    icon: 'gem', 
                                    label: 'Abonnement', 
                                    value: user.subscription_status === 'active' ? 'Actif (Premium)' : user.subscription_status === 'pending' ? 'En attente' : 'Non actif' 
                                } : null,
                            ].filter(Boolean).map((item: any) => (
                                <View key={item.label} style={[styles.infoRow, { borderBottomColor: colors.border }]}>
                                    <View style={styles.infoLeft}>
                                        <FontAwesome5 name={item.icon} size={13} color={colors.primary} style={{ width: 20 }} />
                                        <Text style={[theme.typography.caption, { color: colors.textSecondary, marginLeft: 8 }]}>{item.label}</Text>
                                    </View>
                                    <Text style={[theme.typography.caption, { color: colors.text, fontWeight: '600' }]}>{item.value || '—'}</Text>
                                </View>
                            ))}
                        </GlassCard>

                        <GlassCard style={{ marginBottom: 12 }}>
                            <View style={styles.themeRow}>
                                <View style={styles.themeLeft}>
                                    <FontAwesome5 name={isDarkMode ? 'moon' : 'sun'} size={16} color={isDarkMode ? '#A78BFA' : '#F59E0B'} />
                                    <Text style={[theme.typography.subtitle, { color: colors.text, marginLeft: 12 }]}>
                                        Mode {isDarkMode ? 'sombre' : 'clair'}
                                    </Text>
                                </View>
                                <Switch
                                    value={isDarkMode}
                                    onValueChange={toggleTheme}
                                    trackColor={{ false: colors.border, true: colors.primary + '60' }}
                                    thumbColor={isDarkMode ? colors.primary : '#f0f0f0'}
                                />
                            </View>
                        </GlassCard>

                        <GlassCard style={{ marginBottom: 12 }}>
                            {MENU_ITEMS.filter(item => !item.role || item.role === user?.role).map((item, i) => (
                                <TouchableOpacity
                                    key={item.id}
                                    style={[
                                        styles.menuItem,
                                        i < MENU_ITEMS.filter(m => !m.role || m.role === user?.role).length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }
                                    ]}
                                    activeOpacity={0.75}
                                    onPress={() => {
                                        if (item.id === 'cgu' && user?.role === 'transporter') {
                                            navigation.navigate('TransporterTerms');
                                        } else if (item.route) {
                                            navigation.navigate(item.route);
                                        }
                                    }}
                                >
                                    <View style={[styles.menuIcon, { backgroundColor: colors.primary + '18' }]}>
                                        <FontAwesome5 name={item.icon} size={13} color={colors.primary} />
                                    </View>
                                    <Text style={[theme.typography.subtitle, { color: colors.text, flex: 1, marginLeft: 12 }]}>{item.label}</Text>
                                    <FontAwesome5 name="chevron-right" size={12} color={colors.textMuted} />
                                </TouchableOpacity>
                            ))}
                        </GlassCard>

                        <TouchableOpacity
                            style={[styles.logoutBtn, { backgroundColor: colors.dangerBg, borderColor: colors.danger + '40' }]}
                            onPress={logout}
                            activeOpacity={0.8}
                        >
                            <FontAwesome5 name="sign-out-alt" size={15} color={colors.danger} />
                            <Text style={[theme.typography.subtitle, { color: colors.danger, marginLeft: 10 }]}>
                                Se déconnecter
                            </Text>
                        </TouchableOpacity>

                        <View style={styles.dangerZone}>
                            <Text style={[styles.dangerTitle, { color: colors.textMuted }]}>GESTION DU COMPTE</Text>
                            <TouchableOpacity onPress={handleDeactivate} style={styles.dangerAction}>
                                <Text style={{ color: colors.textSecondary, fontSize: 13 }}>Désactiver temporairement le compte</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={handleDeleteAccount} style={[styles.dangerAction, { marginTop: 10 }]}>
                                <Text style={{ color: colors.danger, fontSize: 13, fontWeight: '700' }}>Supprimer définitivement le compte</Text>
                            </TouchableOpacity>
                        </View>
                    </>
                )}

                {/* MINI DASHBOARD TAB */}
                {tab === 'dashboard' && (
                    <>
                        {loading && <ActivityIndicator color={colors.primary} style={{ marginVertical: 20 }} />}
                        
                        {!loading && stats && (
                            <>
                                <View style={styles.statsGrid}>
                                    <DashboardStatCard
                                        title="Total colis"
                                        value={stats.summary.total}
                                        gradient={theme.isDarkMode ? ['rgba(0, 212, 255, 0.15)', 'rgba(0, 212, 255, 0.05)'] : ['rgba(3, 35, 76, 0.08)', 'rgba(3, 35, 76, 0.03)']}
                                    />
                                    <DashboardStatCard
                                        title="Livrés"
                                        value={stats.summary.delivered}
                                        gradient={['rgba(16, 185, 129, 0.15)', 'rgba(16, 185, 129, 0.05)']}
                                    />
                                </View>
                                <View style={styles.statsGrid}>
                                    <DashboardStatCard
                                        title="En cours"
                                        value={stats.summary.pending + stats.summary.in_transit}
                                        gradient={['rgba(139, 92, 246, 0.15)', 'rgba(139, 92, 246, 0.05)']}
                                    />
                                    <DashboardStatCard
                                        title={user?.role === 'transporter' ? 'Gains total' : 'Total dépensé'}
                                        value={`€${stats.summary.value}`}
                                        gradient={['rgba(245, 158, 11, 0.15)', 'rgba(245, 158, 11, 0.05)']}
                                    />
                                </View>

                                <GlassCard style={{ marginBottom: 12 }}>
                                    <Text style={[theme.typography.h4, { color: colors.text, marginBottom: 4 }]}>Volume mensuel</Text>
                                    <Text style={[theme.typography.caption, { color: colors.textMuted, marginBottom: 16 }]}>6 derniers mois</Text>
                                    <MiniBarChart data={stats.monthlyData.map((m: any) => ({ month: m.month, value: m.count }))} color={colors.primary} />
                                </GlassCard>

                                <GlassCard style={{ marginBottom: 12 }}>
                                    <Text style={[theme.typography.h4, { color: colors.text, marginBottom: 4 }]}>{user?.role === 'transporter' ? 'Gains (€)' : 'Dépenses (€)'}</Text>
                                    <Text style={[theme.typography.caption, { color: colors.textMuted, marginBottom: 16 }]}>6 derniers mois</Text>
                                    <MiniBarChart data={stats.monthlyData} color="#10B981" />
                                </GlassCard>
                            </>
                        )}
                        
                        {!loading && !stats && (
                            <View style={{ padding: 40, alignItems: 'center' }}>
                                <FontAwesome5 name="chart-bar" size={40} color={colors.border} />
                                <Text style={{ color: colors.textMuted, marginTop: 12 }}>Aucune statistique disponible</Text>
                            </View>
                        )}
                    </>
                )}
                <LegalFooter />
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingHorizontal: 20, paddingBottom: 20 },
    profileSection: { alignItems: 'center', paddingTop: 8, marginBottom: 20 },
    avatarWrap: { position: 'relative', marginBottom: 12 },
    avatar: {
        width: 86, height: 86, borderRadius: 26,
        borderWidth: 3, borderColor: 'rgba(255,255,255,0.3)',
    },
    roleBadge: {
        position: 'absolute', bottom: -4, right: -4,
        width: 24, height: 24, borderRadius: 12,
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 2, borderColor: '#030B1A',
    },
    profileName: { fontSize: 22, fontWeight: '800', color: '#FFFFFF', marginBottom: 6 },
    roleTag: {
        paddingHorizontal: 12, paddingVertical: 4,
        borderRadius: 20, borderWidth: 1, marginBottom: 6,
    },
    profileEmail: { fontSize: 13, color: 'rgba(255,255,255,0.6)' },
    tabSwitch: {
        flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 12, padding: 4, gap: 4,
    },
    switchBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 10 },
    content: { padding: 16, paddingBottom: 100 },
    infoRow: {
        flexDirection: 'row', justifyContent: 'space-between',
        alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1,
    },
    infoLeft: { flexDirection: 'row', alignItems: 'center' },
    themeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    themeLeft: { flexDirection: 'row', alignItems: 'center' },
    menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
    menuIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    logoutBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 20,
    },
    statsGrid: { flexDirection: 'row', marginBottom: 8 },
    subscriptionBadge: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        paddingHorizontal: 10, paddingVertical: 4,
        borderRadius: 12, marginTop: 8,
    },
    subscriptionText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
    upgradeBtn: { marginTop: 10 },
    upgradeGradient: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        paddingHorizontal: 16, paddingVertical: 8,
        borderRadius: 20,
    },
    upgradeText: { color: '#fff', fontSize: 12, fontWeight: '800' },
    dangerZone: { marginTop: 20, paddingHorizontal: 10, alignItems: 'center' },
    dangerTitle: { fontSize: 10, fontWeight: 'bold', letterSpacing: 1, marginBottom: 15 },
    dangerAction: { paddingVertical: 5 },
});
