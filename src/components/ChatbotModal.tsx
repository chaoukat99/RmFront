import React, { useState } from 'react';
import { View, StyleSheet, Text, Modal, TouchableOpacity, FlatList, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useTheme } from '../theme';

export const ChatbotModal = ({ visible, onClose }: { visible: boolean; onClose: () => void }) => {
    const { colors, typography, spacing, borderRadius } = useTheme();
    const [messages, setMessages] = useState<{ id: string; text: string; sender: 'user' | 'bot' }[]>([
        { id: '1', text: 'Bonjour ! Je suis RmAssistant. Comment puis-je vous aider aujourd\'hui ?', sender: 'bot' }
    ]);
    const [input, setInput] = useState('');

    const sendMessage = () => {
        if (!input.trim()) return;

        const userMsg = { id: Date.now().toString(), text: input, sender: 'user' as const };
        setMessages(prev => [...prev, userMsg]);
        setInput('');

        // Simulate bot reply
        setTimeout(() => {
            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                text: 'Je suis un assistant simulé. Je pourrai bientôt répondre à toutes vos questions sur Rm Tawssil !',
                sender: 'bot'
            }]);
        }, 1000);
    };

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
                <View style={[styles.modalContent, {
                    backgroundColor: colors.surface,
                    borderTopLeftRadius: borderRadius.xl,
                    borderTopRightRadius: borderRadius.xl,
                }]}>
                    <View style={[styles.header, { borderBottomColor: colors.border, padding: spacing.lg }]}>
                        <Text style={[styles.title, { color: colors.primary }]}>Rm Assistant</Text>
                        <TouchableOpacity onPress={onClose} style={{ padding: spacing.xs }}>
                            <FontAwesome5 name="times" size={20} color={colors.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    <FlatList
                        data={messages}
                        keyExtractor={item => item.id}
                        contentContainerStyle={{ padding: spacing.md }}
                        renderItem={({ item }) => (
                            <View style={[
                                styles.bubble,
                                { borderRadius: borderRadius.lg, padding: spacing.md, marginBottom: spacing.sm },
                                item.sender === 'user'
                                    ? [styles.userBubble, { backgroundColor: colors.primary }]
                                    : [styles.botBubble, { backgroundColor: colors.background, borderColor: colors.border }]
                            ]}>
                                <Text style={[
                                    styles.msgText,
                                    { color: item.sender === 'user' ? '#fff' : colors.text }
                                ]}>
                                    {item.text}
                                </Text>
                            </View>
                        )}
                    />

                    <View style={[styles.inputArea, {
                        borderTopColor: colors.border,
                        padding: spacing.md,
                        backgroundColor: colors.surface
                    }]}>
                        <TextInput
                            style={[styles.input, {
                                backgroundColor: colors.background,
                                borderRadius: borderRadius.round,
                                paddingHorizontal: spacing.md,
                                paddingVertical: spacing.sm
                            }]}
                            placeholder="Posez-moi une question..."
                            value={input}
                            onChangeText={setInput}
                            placeholderTextColor={colors.textSecondary}
                        />
                        <TouchableOpacity onPress={sendMessage} style={[styles.sendBtn, { backgroundColor: colors.primary }]}>
                            <FontAwesome5 name="paper-plane" size={18} color={colors.surface} />
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        height: '75%',
        flexDirection: 'column',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
    },
    bubble: {
        maxWidth: '80%',
    },
    userBubble: {
        alignSelf: 'flex-end',
        borderBottomRightRadius: 4,
    },
    botBubble: {
        alignSelf: 'flex-start',
        borderBottomLeftRadius: 4,
        borderWidth: 1,
    },
    msgText: {
        fontSize: 15,
        fontWeight: '400',
        lineHeight: 22,
    },
    inputArea: {
        flexDirection: 'row',
        borderTopWidth: 1,
        alignItems: 'center',
    },
    input: {
        flex: 1,
        marginRight: 10,
    },
    sendBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    }
});
