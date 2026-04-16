import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { useTheme } from '../theme';
import { CustomButton } from './CustomButton';
import { CustomInput } from './CustomInput';

interface Props {
    visible: boolean;
    onClose: () => void;
    onApply: (filters: any) => void;
}

export const FilterModal: React.FC<Props> = ({ visible, onClose, onApply }) => {
    const { colors, borderRadius, spacing, typography } = useTheme();
    const [route, setRoute] = useState('');
    const [maxPrice, setMaxPrice] = useState('');

    const handleApply = () => {
        onApply({ route, maxPrice });
        onClose();
    };

    return (
        <Modal visible={visible} transparent animationType="slide">
            <View style={styles.overlay}>
                <View style={[styles.modalContainer, {
                    backgroundColor: colors.surface,
                    padding: spacing.lg,
                    borderTopLeftRadius: borderRadius.xl,
                    borderTopRightRadius: borderRadius.xl,
                }]}>
                    <Text style={[styles.title, { color: colors.text, marginBottom: spacing.md }]}>Filtres</Text>
                    <CustomInput
                        label="Route (ex: Casablanca -> Paris)"
                        value={route}
                        onChangeText={setRoute}
                        placeholder="Entrez la route"
                    />
                    <CustomInput
                        label="Prix Max (€)"
                        value={maxPrice}
                        onChangeText={setMaxPrice}
                        keyboardType="numeric"
                        placeholder="ex: 100"
                    />

                    <View style={[styles.buttonContainer, { marginTop: spacing.lg }]}>
                        <TouchableOpacity onPress={onClose} style={[styles.cancelButton, { padding: spacing.md }]}>
                            <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Annuler</Text>
                        </TouchableOpacity>
                        <View style={{ flex: 1, marginLeft: 10 }}>
                            <CustomButton title="Appliquer" onPress={handleApply} />
                        </View>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContainer: {
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cancelButton: {
    },
    cancelText: {
        fontSize: 15,
        fontWeight: '600',
    },
});
