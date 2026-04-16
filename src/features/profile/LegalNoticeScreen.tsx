import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard } from '../../components';
import { useTheme } from '../../theme';

export const LegalNoticeScreen = ({ navigation }: any) => {
    const theme = useTheme();
    const { colors } = theme;

    const legalData = [
        { label: 'Dénomination sociale', value: 'RM TAWSSIL', icon: 'building' },
        { label: 'Siège social', value: '29 RUE MOHAMED EL BAAMRANI RESIDENCE SARA 2 ETG 2 N 206, Casablanca', icon: 'map-marker-alt' },
        { label: 'Capital social', value: '10 000 DH', icon: 'money-bill-wave' },
        { label: 'Registre du Commerce (RC)', value: '602707', icon: 'file-contract' },
        { label: 'ICE', value: '003829098000058', icon: 'fingerprint' },
        { label: 'Identifiant Fiscal (IF)', value: '72016944', icon: 'tag' },
        { label: 'Taxe Professionnelle (TP)', value: '32302705', icon: 'receipt' },
    ];

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <LinearGradient
                colors={theme.isDarkMode ? ['#030B1A', '#0F172A'] : ['#03234c', '#1E40AF']}
                style={styles.header}
            >
                <SafeAreaView edges={['top']}>
                    <View style={styles.headerTop}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                            <FontAwesome5 name="arrow-left" size={16} color="#fff" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>Mentions Légales</Text>
                        <View style={{ width: 40 }} />
                    </View>
                </SafeAreaView>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.logoSection}>
                    <Image source={require('../../../logo.jpeg')} style={styles.logo} />
                    <Text style={[styles.appName, { color: colors.text }]}>RM TAWSSIL</Text>
                    <Text style={[styles.appVersion, { color: colors.textMuted }]}>Version 1.0.0 (Bêta)</Text>
                </View>

                <GlassCard style={styles.card}>
                    <Text style={[styles.sectionTitle, { color: colors.primary }]}>Identification de l'entreprise</Text>
                    {legalData.map((item, index) => (
                        <View key={index} style={[styles.infoRow, index < legalData.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
                            <View style={styles.infoIconWrap}>
                                <FontAwesome5 name={item.icon} size={14} color={colors.primary} />
                            </View>
                            <View style={styles.infoTextWrap}>
                                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{item.label}</Text>
                                <Text style={[styles.infoValue, { color: colors.text }]}>{item.value}</Text>
                            </View>
                        </View>
                    ))}
                </GlassCard>

                <GlassCard style={styles.card}>
                    <Text style={[styles.sectionTitle, { color: colors.primary }]}>Hébergement & Développement</Text>
                    <Text style={[styles.bodyText, { color: colors.textSecondary }]}>
                        Le service RM TAWSSIL est édité et exploité par l'entreprise RM TAWSSIL.
                    </Text>
                    <Text style={[styles.bodyText, { color: colors.textSecondary, marginTop: 8 }]}>
                        Solution technologique développée pour l'optimisation du transport logistique entre le Maroc et l'Europe.
                    </Text>
                </GlassCard>

                <TouchableOpacity 
                    style={[styles.linkBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
                    onPress={() => Linking.openURL('https://rmtawssil.com/privacy')}
                >
                    <Text style={[styles.linkText, { color: colors.text }]}>Politique de confidentialité</Text>
                    <FontAwesome5 name="external-link-alt" size={12} color={colors.textMuted} />
                </TouchableOpacity>

                <TouchableOpacity 
                    style={[styles.linkBtn, { backgroundColor: colors.surface, borderColor: colors.border, marginTop: 12 }]}
                    onPress={() => Linking.openURL('https://rmtawssil.com/terms')}
                >
                    <Text style={[styles.linkText, { color: colors.text }]}>Conditions Générales d'Utilisation (CGU)</Text>
                    <FontAwesome5 name="external-link-alt" size={12} color={colors.textMuted} />
                </TouchableOpacity>

                <View style={styles.footer}>
                    <Text style={[styles.footerText, { color: colors.textMuted }]}>
                        © {new Date().getFullYear()} RM TAWSSIL. Tous droits réservés.
                    </Text>
                    <Text style={[styles.footerText, { color: colors.textMuted, marginTop: 4 }]}>
                        Conformité CNDP - Protection des données personnelles
                    </Text>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingBottom: 20 },
    headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 10 },
    backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
    content: { padding: 16, paddingBottom: 40 },
    logoSection: { alignItems: 'center', marginBottom: 24, marginTop: 10 },
    logo: { width: 70, height: 70, borderRadius: 18, marginBottom: 12 },
    appName: { fontSize: 22, fontWeight: 'bold', letterSpacing: 1 },
    appVersion: { fontSize: 12, marginTop: 4 },
    card: { padding: 20, marginBottom: 16 },
    sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 },
    infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
    infoIconWrap: { width: 32, alignItems: 'center' },
    infoTextWrap: { flex: 1, marginLeft: 12 },
    infoLabel: { fontSize: 11, fontWeight: '600', marginBottom: 2 },
    infoValue: { fontSize: 13, fontWeight: '500' },
    bodyText: { fontSize: 14, lineHeight: 20 },
    linkBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: 14, borderWidth: 1 },
    linkText: { fontSize: 14, fontWeight: '600' },
    footer: { marginTop: 32, alignItems: 'center' },
    footerText: { fontSize: 11, textAlign: 'center' },
});
