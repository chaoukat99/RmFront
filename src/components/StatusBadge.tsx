import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme';

type StatusType = 'Pending' | 'Accepted' | 'In Transit' | 'Delivered' | 'Cancelled'
    | 'active' | 'pending' | 'approved' | 'rejected' | 'suspended';

interface Props {
    status: StatusType | string;
    size?: 'sm' | 'md';
}

const STATUS_CONFIG: Record<string, { bg: string; text: string; dot: string; label?: string }> = {
    Pending: { bg: '#FEF3C7', text: '#92400E', dot: '#F59E0B', label: 'En attente' },
    pending: { bg: '#FEF3C7', text: '#92400E', dot: '#F59E0B', label: 'En attente' },
    Accepted: { bg: '#D1FAE5', text: '#065F46', dot: '#10B981', label: 'Accepté' },
    approved: { bg: '#D1FAE5', text: '#065F46', dot: '#10B981', label: 'Approuvé' },
    active: { bg: '#DBEAFE', text: '#1E40AF', dot: '#3B82F6', label: 'Actif' },
    'In Transit': { bg: '#EDE9FE', text: '#5B21B6', dot: '#8B5CF6', label: 'En transit' },
    Delivered: { bg: '#D1FAE5', text: '#065F46', dot: '#10B981', label: 'Livré' },
    Cancelled: { bg: '#FEE2E2', text: '#991B1B', dot: '#EF4444', label: 'Annulé' },
    rejected: { bg: '#FEE2E2', text: '#991B1B', dot: '#EF4444', label: 'Rejeté' },
    suspended: { bg: '#F3F4F6', text: '#374151', dot: '#9CA3AF', label: 'Suspendu' },
};

const DARK_STATUS_CONFIG: Record<string, { bg: string; text: string; dot: string; label?: string }> = {
    Pending: { bg: 'rgba(245, 158, 11, 0.15)', text: '#FCD34D', dot: '#F59E0B', label: 'En attente' },
    pending: { bg: 'rgba(245, 158, 11, 0.15)', text: '#FCD34D', dot: '#F59E0B', label: 'En attente' },
    Accepted: { bg: 'rgba(16, 185, 129, 0.15)', text: '#6EE7B7', dot: '#10B981', label: 'Accepté' },
    approved: { bg: 'rgba(16, 185, 129, 0.15)', text: '#6EE7B7', dot: '#10B981', label: 'Approuvé' },
    active: { bg: 'rgba(0, 212, 255, 0.15)', text: '#67E8F9', dot: '#22D3EE', label: 'Actif' },
    'In Transit': { bg: 'rgba(139, 92, 246, 0.15)', text: '#C4B5FD', dot: '#8B5CF6', label: 'En transit' },
    Delivered: { bg: 'rgba(16, 185, 129, 0.15)', text: '#6EE7B7', dot: '#10B981', label: 'Livré' },
    Cancelled: { bg: 'rgba(244, 63, 94, 0.15)', text: '#FCA5A5', dot: '#F43F5E', label: 'Annulé' },
    rejected: { bg: 'rgba(244, 63, 94, 0.15)', text: '#FCA5A5', dot: '#F43F5E', label: 'Rejeté' },
    suspended: { bg: 'rgba(107, 114, 128, 0.15)', text: '#9CA3AF', dot: '#6B7280', label: 'Suspendu' },
};

export const StatusBadge: React.FC<Props> = ({ status, size = 'md' }) => {
    const { isDarkMode } = useTheme();
    const config = isDarkMode
        ? (DARK_STATUS_CONFIG[status] || DARK_STATUS_CONFIG.suspended)
        : (STATUS_CONFIG[status] || STATUS_CONFIG.suspended);

    const isSmall = size === 'sm';

    return (
        <View style={[
            styles.badge,
            {
                backgroundColor: config.bg,
                paddingHorizontal: isSmall ? 8 : 10,
                paddingVertical: isSmall ? 2 : 4,
                borderRadius: 99,
            }
        ]}>
            <View style={[styles.dot, { backgroundColor: config.dot, width: isSmall ? 5 : 6, height: isSmall ? 5 : 6 }]} />
            <Text style={[
                styles.label,
                { color: config.text, fontSize: isSmall ? 10 : 11 }
            ]}>
                {config.label || status}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
    },
    dot: {
        borderRadius: 99,
        marginRight: 5,
    },
    label: {
        fontWeight: '700',
        letterSpacing: 0.3,
    },
});
