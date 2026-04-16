import React, { useEffect, useState } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Image, Animated, ActivityIndicator, RefreshControl
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard, DashboardStatCard, StatusBadge, GlowingButton } from '../../components';
import api from '../../services/api';
import { useTheme } from '../../theme';

const MiniBarChart = ({ data, color }: { data: any[]; color: string }) => {
    const theme = useTheme();
    if (!data || data.length === 0) return (
        <View style={{ height: 70, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 10, color: theme.colors.textMuted }}>Pas de données</Text>
        </View>
    );
    const max = Math.max(...data.map(d => Number(d.revenue) || 0), 1);
    return (
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 70, gap: 6, paddingHorizontal: 4 }}>
            {data.map(d => (
                <View key={d.month} style={{ flex: 1, alignItems: 'center' }}>
                    <View style={{
                        height: Math.max(((Number(d.revenue) || 0) / max) * 58, 4),
                        backgroundColor: color,
                        borderRadius: 4,
                        width: '90%',
                        opacity: 0.85,
                    }} />
                    <Text style={{ fontSize: 8, color: theme.colors.textMuted, marginTop: 4 }}>{d.month}</Text>
                </View>
            ))}
        </View>
    );
};

export const AdminDashboard = () => {
    const theme = useTheme();
    const { colors } = theme;
    const [stats, setStats] = useState<any>(null);
    const [monthlyRevenue, setMonthlyRevenue] = useState<any[]>([]);
    const [transporters, setTransporters] = useState<any[]>([]);
    const [reclamations, setReclamations] = useState<any[]>([]);
    const [trajectories, setTrajectories] = useState<any[]>([]);
    const [tab, setTab] = useState<'overview' | 'transporters' | 'subscriptions' | 'trajectories' | 'reclamations'>('overview');
    const [loading, setLoading] = useState(true);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const [statsRes, revRes, transRes, recRes, trajRes] = await Promise.all([
                api.get('/admin/stats'),
                api.get('/admin/revenue'),
                api.get('/admin/users?role=transporter'),
                api.get('/reclamations'),
                api.get('/admin/trajectories?status=pending')
            ]);

            const data = statsRes.data;
            setStats({
                totalUsers: data.users?.total_users || 0,
                totalDeliveries: data.deliveries?.total_deliveries || 0,
                totalRevenue: data.deliveries?.total_revenue || 0,
                totalTransporters: data.transporters?.total_transporters || 0,
                pendingTransporters: data.transporters?.pending_transporters || 0,
                activeRoutes: data.routes?.active_routes || 0,
                pendingUsers: data.users?.pending_users || 0
            });

            setMonthlyRevenue(revRes.data);
            setTransporters(transRes.data);
            setReclamations(recRes.data);
            setTrajectories(trajRes.data);
        } catch (err) {
            console.log("Dashboard data error", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const handleApproveTransporter = (id: string, name: string) => {
        api.patch(`/admin/users/${id}/status`, { status: 'active' })
            .then(() => {
                Alert.alert('✅ Compte Activé', `L'accès pour ${name} est maintenant actif.`);
                fetchDashboardData();
            })
            .catch(err => {
                Alert.alert('Erreur', err.response?.data?.error || 'Erreur lors de l\'activation');
            });
    };

    const handleSuspendTransporter = (id: string, name: string) => {
        api.patch(`/admin/users/${id}/status`, { status: 'suspended' })
            .then(() => {
                Alert.alert('⚠️ Suspendu', `${name} a été suspendu.`);
                fetchDashboardData();
            })
            .catch(err => {
                Alert.alert('Erreur', err.response?.data?.error || 'Erreur lors de la suspension');
            });
    };

    const handleResolveReclamation = (id: string) => {
        api.patch(`/reclamations/${id}/resolve`, { admin_note: 'Résolu via dashboard admin' })
            .then(() => {
                Alert.alert('Résolu', `Réclamation résolue avec succès`);
                fetchDashboardData();
            })
            .catch(err => {
                Alert.alert('Erreur', err.response?.data?.error || 'Erreur lors de la résolution');
            });
    };
    const handleApproveSubscription = (id: string, name: string) => {
        api.patch(`/transporters/${id}/subscription/approve`, { decision: 'approved' })
            .then(() => {
                Alert.alert('✅ Abonnement Approuvé', `L'abonnement premium pour ${name} a été activé.`);
                fetchDashboardData();
            })
            .catch(err => {
                Alert.alert('Erreur', err.response?.data?.error || 'Erreur lors de l\'approbation');
            });
    };

    const handleRejectSubscription = (id: string, name: string) => {
        api.patch(`/transporters/${id}/subscription/approve`, { decision: 'rejected', admin_note: 'Demande refusée par l\'administrateur.' })
            .then(() => {
                Alert.alert('❌ Abonnement Refusé', `La demande d'abonnement pour ${name} a été rejetée.`);
                fetchDashboardData();
            })
            .catch(err => {
                Alert.alert('Erreur', err.response?.data?.error || 'Erreur lors du rejet');
            });
    };

    const handleApproveTrajectory = (id: string) => {
        api.patch(`/transporters/trajectories/${id}/approve`, { status: 'approved' })
            .then(() => {
                Alert.alert('✅ Trajet Approuvé', `Le trajet a été validé.`);
                fetchDashboardData();
            })
            .catch(err => {
                Alert.alert('Erreur', err.response?.data?.error || 'Erreur lors de l\'approbation');
            });
    };

    const handleRejectTrajectory = (id: string) => {
        api.patch(`/transporters/trajectories/${id}/approve`, { status: 'rejected' })
            .then(() => {
                Alert.alert('❌ Trajet Refusé', `Le trajet a été rejeté.`);
                fetchDashboardData();
            })
            .catch(err => {
                Alert.alert('Erreur', err.response?.data?.error || 'Erreur lors du rejet');
            });
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Executive Header */}
            <LinearGradient
                colors={theme.isDarkMode ? ['#030B1A', '#1A0B1A', '#2A0B2A'] : ['#4A0070', '#6B21A8', '#9333EA']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.header}
            >
                <View style={[styles.orb, { backgroundColor: 'rgba(255,255,255,0.03)' }]} />
                <SafeAreaView edges={['top']}>
                    <View style={styles.headerTop}>
                        <View style={styles.adminProfileHeader}>
                            <View style={styles.adminAvatarBox}>
                                <FontAwesome5 name="user-shield" size={20} color="#FBBF24" />
                            </View>
                            <View style={{ marginLeft: 12 }}>
                                <Text style={styles.adminTitle}>Centre de Contrôle</Text>
                                <Text style={styles.adminSubtitle}>Platform Manager Excellence</Text>
                            </View>
                        </View>
                        <View style={styles.liveBadge}>
                            <View style={styles.pulseDot} />
                            <Text style={styles.liveText}>SYSTÈME ACTIF</Text>
                        </View>
                    </View>

                    {/* High-level Platform metrics */}
                    <View style={styles.platformMetrics}>
                        {[
                            { val: stats?.totalRevenue ? `€${(Number(stats.totalRevenue) / 1000).toFixed(1)}k` : '0€', label: 'Rev. Net', color: '#10B981' },
                            { val: stats?.totalDeliveries ?? 0, label: 'Transits', color: '#A78BFA' },
                            { val: stats?.pendingUsers ?? 0, label: 'À Valider', color: '#F43F5E' },
                            { val: stats?.totalUsers ?? 0, label: 'Utilisateurs', color: '#00D4FF' }
                        ].map((m, i) => (
                            <View key={m.label} style={[styles.metricCard, { borderLeftColor: m.color }]}>
                                <Text style={[styles.metricVal, { color: m.color }]}>{m.val}</Text>
                                <Text style={styles.metricLabel}>{m.label}</Text>
                            </View>
                        ))}
                    </View>

                    {/* Tabs */}
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll} contentContainerStyle={styles.tabContainer}>
                        {[['overview', 'DASHBOARD'], ['transporters', 'PARTENAIRES'], ['subscriptions', 'ABOS'], ['trajectories', 'TRAJETS'], ['reclamations', 'LITIGES']].map(([key, label]) => (
                            <TouchableOpacity
                                key={key}
                                style={[styles.tab, tab === key && styles.activeTab]}
                                onPress={() => setTab(key as any)}
                            >
                                <Text style={[styles.tabText, tab === key && styles.activeTabText]}>
                                    {label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </SafeAreaView>
            </LinearGradient>

            <ScrollView 
                contentContainerStyle={styles.content} 
                showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchDashboardData} tintColor={colors.primary} />}
            >
                {/* OVERVIEW */}
                {tab === 'overview' && (
                    <>
                        <View style={styles.row}>
                            <DashboardStatCard 
                                title="Performance Réseau" 
                                value={`${stats?.activeRoutes || 0} Routes`} 
                                gradient={['rgba(34, 211, 238, 0.12)', 'rgba(34, 211, 238, 0.04)']} 
                            />
                            <DashboardStatCard 
                                title="Score Satisfaction" 
                                value="4.8 / 5" 
                                gradient={['rgba(251, 191, 36, 0.12)', 'rgba(251, 191, 36, 0.04)']} 
                            />
                        </View>

                        <GlassCard style={{ marginBottom: 16 }}>
                            <View style={styles.chartHeader}>
                                <View>
                                    <Text style={[theme.typography.h4, { color: colors.text }]}>Croissance Revenus (EUR)</Text>
                                    <Text style={[theme.typography.caption, { color: colors.textMuted }]}>Évolution sur les 6 derniers mois</Text>
                                </View>
                                <View style={[styles.increaseBadge, { backgroundColor: colors.success + '20' }]}>
                                    <FontAwesome5 name="arrow-up" size={10} color={colors.success} />
                                    <Text style={{ color: colors.success, fontSize: 11, fontWeight: '700', marginLeft: 4 }}>+12%</Text>
                                </View>
                            </View>
                            <MiniBarChart data={monthlyRevenue} color={colors.accent || '#A78BFA'} />
                        </GlassCard>

                        <Text style={[theme.typography.h4, { color: colors.text, marginBottom: 12, marginTop: 4 }]}>Réclamations Prioritaires</Text>
                        {reclamations.filter(r => r.status === 'open').slice(0, 2).map(rec => (
                            <TouchableOpacity key={rec.id} onPress={() => setTab('reclamations')} activeOpacity={0.8}>
                                <GlassCard style={{ marginBottom: 10, borderColor: colors.danger + '30' }}>
                                    <View style={styles.compactRecRow}>
                                        <View style={[styles.recIndicator, { backgroundColor: colors.danger }]} />
                                        <View style={{ flex: 1, marginLeft: 12 }}>
                                            <Text style={[theme.typography.subtitle, { color: colors.text }]}>{rec.subject}</Text>
                                            <Text style={[theme.typography.caption, { color: colors.textMuted }]}>{rec.description.slice(0, 50)}...</Text>
                                        </View>
                                        <FontAwesome5 name="chevron-right" size={12} color={colors.textMuted} />
                                    </View>
                                </GlassCard>
                            </TouchableOpacity>
                        ))}
                    </>
                )}

                {/* TRANSPORTERS TAB */}
                {tab === 'transporters' && (
                    <>
                        <View style={styles.sectionTitleRow}>
                            <Text style={[theme.typography.h3, { color: colors.text }]}>Partenaires Logistiques</Text>
                            <Text style={[theme.typography.caption, { color: colors.textMuted }]}>{transporters.length} au total</Text>
                        </View>
                        
                        {transporters.map(t => (
                            <GlassCard key={t.id} style={{ marginBottom: 16 }}>
                                <View style={styles.tRow}>
                                    <View style={styles.tAvatarWrap}>
                                        {t.avatar ? (
                                            <Image source={{ uri: t.avatar }} style={styles.tAvatar} />
                                        ) : (
                                            <View style={[styles.tAvatar, { backgroundColor: colors.primary + '15', alignItems: 'center', justifyContent: 'center' }]}>
                                                <FontAwesome5 name="truck" size={18} color={colors.primary} />
                                            </View>
                                        )}
                                        {t.status === 'active' && <View style={styles.activeDot} />}
                                    </View>
                                    
                                    <View style={{ flex: 1, marginLeft: 14 }}>
                                        <Text style={[theme.typography.h4, { color: colors.text }]}>{t.name}</Text>
                                        <Text style={[theme.typography.caption, { color: colors.textMuted }]}>{t.email}</Text>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 8 }}>
                                            <StatusBadge status={t.status} size="sm" />
                                            {t.verified === 1 && (
                                                <View style={styles.verifiedTag}>
                                                    <FontAwesome5 name="check-circle" size={10} color="#10B981" />
                                                    <Text style={styles.verifiedTagText}>VÉRIFIÉ</Text>
                                                </View>
                                            )}
                                            {t.subscription_status === 'active' && (
                                                <View style={[styles.verifiedTag, { backgroundColor: 'rgba(139, 92, 246, 0.12)' }]}>
                                                    <FontAwesome5 name="gem" size={10} color="#8B5CF6" />
                                                    <Text style={[styles.verifiedTagText, { color: '#8B5CF6' }]}>PREMIUM</Text>
                                                </View>
                                            )}
                                        </View>
                                    </View>
                                    <View style={{ alignItems: 'flex-end' }}>
                                        <Text style={styles.tRating}>⭐ {Number(t.rating || 0).toFixed(1)}</Text>
                                        <Text style={[theme.typography.caption, { color: colors.textMuted }]}>{t.total_deliveries || 0} livr.</Text>
                                    </View>
                                </View>

                                <View style={styles.tActions}>
                                    <GlowingButton 
                                        title={t.status === 'suspended' ? "Réactiver" : "Suspendre"} 
                                        variant={t.status === 'suspended' ? "success" : "danger"}
                                        size="sm"
                                        fullWidth={false}
                                        onPress={() => t.status === 'suspended' ? handleApproveTransporter(t.id, t.name) : handleSuspendTransporter(t.id, t.name)}
                                    />
                                    <GlowingButton 
                                        title="Détails" 
                                        variant="outline"
                                        size="sm"
                                        fullWidth={false}
                                        onPress={() => Alert.alert('Profil', `ID: ${t.id}\nVéhicule: ${t.vehicle || 'Non renseigné'}\nLicence: ${t.license_number || 'N/A'}`)}
                                    />
                                </View>
                            </GlassCard>
                        ))}
                    </>
                )}

                {/* SUBSCRIPTIONS TAB */}
                {tab === 'subscriptions' && (
                    <>
                        <View style={styles.sectionTitleRow}>
                            <Text style={[theme.typography.h3, { color: colors.text }]}>Demandes d'Abonnement</Text>
                            <Text style={[theme.typography.caption, { color: colors.textMuted }]}>
                                {transporters.filter(t => t.subscription_status === 'pending').length} en attente
                            </Text>
                        </View>

                        {transporters.filter(t => t.subscription_status === 'pending').length === 0 && (
                            <View style={styles.emptyState}>
                                <FontAwesome5 name="gem" size={40} color={colors.primary + '40'} />
                                <Text style={[theme.typography.body, { color: colors.textMuted, marginTop: 16 }]}>Aucune demande d'abonnement</Text>
                            </View>
                        )}

                        {transporters.filter(t => t.subscription_status === 'pending').map(t => (
                            <GlassCard key={t.id} style={{ marginBottom: 16, borderLeftWidth: 4, borderLeftColor: colors.primary }}>
                                <View style={styles.tRow}>
                                    <View style={styles.tAvatarWrap}>
                                        {t.avatar ? (
                                            <Image source={{ uri: t.avatar }} style={styles.tAvatar} />
                                        ) : (
                                            <View style={[styles.tAvatar, { backgroundColor: colors.primary + '15', alignItems: 'center', justifyContent: 'center' }]}>
                                                <FontAwesome5 name="user" size={18} color={colors.primary} />
                                            </View>
                                        )}
                                    </View>
                                    
                                    <View style={{ flex: 1, marginLeft: 14 }}>
                                        <Text style={[theme.typography.h4, { color: colors.text }]}>{t.name}</Text>
                                        <Text style={[theme.typography.caption, { color: colors.textMuted }]}>{t.email}</Text>
                                        <Text style={[theme.typography.caption, { color: colors.primary, fontWeight: '700', marginTop: 4 }]}>DEMANDE PREMIUM</Text>
                                    </View>
                                </View>

                                <View style={styles.tActions}>
                                    <GlowingButton 
                                        title="Approuver Premium" 
                                        variant="success"
                                        size="sm"
                                        fullWidth={false}
                                        onPress={() => handleApproveSubscription(t.id, t.name)}
                                    />
                                    <GlowingButton 
                                        title="Rejeter" 
                                        variant="outline"
                                        size="sm"
                                        fullWidth={false}
                                        onPress={() => handleRejectSubscription(t.id, t.name)}
                                    />
                                </View>
                            </GlassCard>
                        ))}
                    </>
                )}

                {/* TRAJECTORIES TAB */}
                {tab === 'trajectories' && (
                    <>
                        <View style={styles.sectionTitleRow}>
                            <Text style={[theme.typography.h3, { color: colors.text }]}>Trajets en attente</Text>
                            <Text style={[theme.typography.caption, { color: colors.textMuted }]}>
                                {trajectories.length} demandes
                            </Text>
                        </View>

                        {trajectories.length === 0 && (
                            <View style={styles.emptyState}>
                                <FontAwesome5 name="route" size={40} color={colors.primary + '40'} />
                                <Text style={[theme.typography.body, { color: colors.textMuted, marginTop: 16 }]}>Aucune demande de trajet</Text>
                            </View>
                        )}

                        {trajectories.map(t => (
                            <GlassCard key={t.id} style={{ marginBottom: 16, borderLeftWidth: 4, borderLeftColor: colors.warning }}>
                                <View style={styles.recHeaderRow}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={[theme.typography.h4, { color: colors.text }]}>{t.from_city} ➔ {t.to_city}</Text>
                                        <Text style={[theme.typography.caption, { color: colors.textMuted, marginTop: 2 }]}>
                                            Transporteur: {t.transporter_name} ({t.transporter_email})
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.tActions}>
                                    <GlowingButton 
                                        title="Approuver" 
                                        variant="success"
                                        size="sm"
                                        fullWidth={false}
                                        onPress={() => handleApproveTrajectory(t.id)}
                                    />
                                    <GlowingButton 
                                        title="Rejeter" 
                                        variant="danger"
                                        size="sm"
                                        fullWidth={false}
                                        onPress={() => handleRejectTrajectory(t.id)}
                                    />
                                </View>
                            </GlassCard>
                        ))}
                    </>
                )}

                {/* RECLAMATIONS TAB */}
                {tab === 'reclamations' && (
                    <>
                        <View style={styles.sectionTitleRow}>
                            <Text style={[theme.typography.h3, { color: colors.text }]}>Gestion des Litiges</Text>
                            <Text style={[theme.typography.caption, { color: colors.textMuted }]}>{reclamations.filter(r => r.status === 'open').length} ouverts</Text>
                        </View>

                        {reclamations.length === 0 && (
                            <View style={styles.emptyState}>
                                <FontAwesome5 name="check-double" size={40} color={colors.success + '40'} />
                                <Text style={[theme.typography.body, { color: colors.textMuted, marginTop: 16 }]}>Aucun litige en attente</Text>
                            </View>
                        )}

                        {reclamations.map(rec => (
                            <GlassCard key={rec.id} style={{ marginBottom: 16, borderLeftWidth: 4, borderLeftColor: rec.status === 'open' ? colors.danger : colors.success }}>
                                <View style={styles.recHeaderRow}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={[theme.typography.h4, { color: colors.text }]}>{rec.subject}</Text>
                                        <Text style={[theme.typography.caption, { color: colors.textMuted, marginTop: 2 }]}>
                                            Ref: {rec.tracking_code || 'N/A'} • {new Date(rec.created_at).toLocaleDateString()}
                                        </Text>
                                    </View>
                                    <StatusBadge status={rec.status === 'open' ? 'Pending' : 'Delivered'} size="sm" />
                                </View>

                                <Text style={[theme.typography.bodySmall, { color: colors.text, marginTop: 12, lineHeight: 18 }]}>
                                    {rec.description}
                                </Text>

                                <View style={[styles.recUserLine, { backgroundColor: colors.card, borderColor: colors.border }]}>
                                    <FontAwesome5 name="user" size={10} color={colors.textMuted} />
                                    <Text style={{ color: colors.textSecondary, fontSize: 11, marginLeft: 6 }}>{rec.client_name} ({rec.client_email})</Text>
                                </View>

                                {rec.status === 'open' && (
                                    <View style={styles.recActionsRow}>
                                        <GlowingButton 
                                            title="Résoudre le litige" 
                                            variant="success"
                                            size="sm"
                                            onPress={() => handleResolveReclamation(rec.id)}
                                        />
                                        <TouchableOpacity style={styles.recContactBtn}>
                                            <FontAwesome5 name="envelope" size={14} color={colors.primary} />
                                        </TouchableOpacity>
                                    </View>
                                )}
                                {rec.status !== 'open' && rec.admin_note && (
                                    <View style={styles.adminNote}>
                                        <Text style={styles.adminNoteLabel}>Note Admin:</Text>
                                        <Text style={styles.adminNoteText}>{rec.admin_note}</Text>
                                    </View>
                                )}
                            </GlassCard>
                        ))}
                    </>
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingHorizontal: 20, paddingBottom: 20, overflow: 'hidden' },
    orb: { position: 'absolute', width: 250, height: 250, borderRadius: 125, top: -100, right: -60 },
    headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, marginBottom: 20 },
    adminProfileHeader: { flexDirection: 'row', alignItems: 'center' },
    adminAvatarBox: { width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(251, 191, 36, 0.15)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(251, 191, 36, 0.3)' },
    adminTitle: { fontSize: 20, fontWeight: '900', color: '#fff', letterSpacing: -0.5 },
    adminSubtitle: { fontSize: 11, color: 'rgba(255,255,255,0.5)', marginTop: 2 },
    liveBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(16, 185, 129, 0.15)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(16, 185, 129, 0.3)' },
    pulseDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#10B981', marginRight: 8 },
    liveText: { fontSize: 10, fontWeight: '800', color: '#10B981', letterSpacing: 0.5 },
    platformMetrics: { flexDirection: 'row', gap: 10, marginBottom: 20 },
    metricCard: { flex: 1, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 10, borderLeftWidth: 3 },
    metricVal: { fontSize: 16, fontWeight: '900' },
    metricLabel: { fontSize: 9, color: 'rgba(255,255,255,0.5)', marginTop: 2, textTransform: 'uppercase', fontWeight: '700' },
    tabScroll: { marginTop: 10, flexGrow: 0 },
    tabContainer: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 12, padding: 4, gap: 4 },
    tab: { paddingHorizontal: 16, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
    activeTab: { backgroundColor: 'rgba(255,255,255,0.2)' },
    tabText: { fontSize: 11, fontWeight: '800', color: 'rgba(255,255,255,0.5)', letterSpacing: 0.5 },
    activeTabText: { color: '#fff' },
    content: { padding: 16, paddingBottom: 100 },
    row: { flexDirection: 'row', gap: 12, marginBottom: 12 },
    chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
    increaseBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
    compactRecRow: { flexDirection: 'row', alignItems: 'center' },
    recIndicator: { width: 4, height: 36, borderRadius: 2 },
    sectionTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 16, marginTop: 8 },
    tRow: { flexDirection: 'row', alignItems: 'center' },
    tAvatarWrap: { position: 'relative' },
    tAvatar: { width: 50, height: 50, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
    activeDot: { position: 'absolute', bottom: -2, right: -2, width: 12, height: 12, borderRadius: 6, backgroundColor: '#10B981', borderWidth: 2, borderColor: '#111827' },
    verifiedTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(16, 185, 129, 0.12)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
    verifiedTagText: { fontSize: 9, fontWeight: '800', color: '#10B981', marginLeft: 4 },
    tRating: { fontSize: 16, fontWeight: '900', color: '#FBBF24' },
    tActions: { flexDirection: 'row', gap: 10, marginTop: 16, justifyContent: 'flex-end' },
    emptyState: { alignItems: 'center', padding: 60 },
    recHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    recUserLine: { flexDirection: 'row', alignItems: 'center', marginTop: 12, padding: 8, borderRadius: 8, borderWidth: 1 },
    recActionsRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
    recContactBtn: { width: 42, height: 42, borderRadius: 12, backgroundColor: 'rgba(0, 212, 255, 0.1)', alignItems: 'center', justifyContent: 'center' },
    adminNote: { marginTop: 12, padding: 10, backgroundColor: 'rgba(16, 185, 129, 0.05)', borderRadius: 8, borderLeftWidth: 2, borderLeftColor: '#10B981' },
    adminNoteLabel: { fontSize: 10, fontWeight: '800', color: '#10B981', textTransform: 'uppercase' },
    adminNoteText: { fontSize: 12, color: '#475569', marginTop: 2 }
});
