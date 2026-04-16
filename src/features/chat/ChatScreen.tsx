import React, { useState, useEffect, useRef } from 'react';
import {
    View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
    KeyboardAvoidingView, Platform, Image, Alert, Modal, ActivityIndicator, Linking
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../theme';
import api, { UPLOADS_URL } from '../../services/api';

interface Message {
    id: string;
    senderId?: string;
    sender_id?: string;
    recipientId?: string;
    text?: string;
    content?: string;
    message_type: 'text' | 'image' | 'audio' | 'file';
    file_size?: number;
    timestamp?: string;
    created_at?: string;
    sender_name?: string;
}

const AudioPlayer = ({ url, isMe }: { url: string; isMe: boolean }) => {
    const theme = useTheme();
    const { colors } = theme;
    const [sound, setSound] = useState<Audio.Sound | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [position, setPosition] = useState(0);
    const [duration, setDuration] = useState(0);

    async function playPause() {
        if (sound) {
            if (isPlaying) {
                await sound.pauseAsync();
            } else {
                await sound.playAsync();
            }
        } else {
            const { sound: newSound } = await Audio.Sound.createAsync(
                { uri: UPLOADS_URL + url },
                { shouldPlay: true },
                onPlaybackStatusUpdate
            );
            setSound(newSound);
        }
    }

    const onPlaybackStatusUpdate = (status: any) => {
        if (status.isLoaded) {
            setPosition(status.positionMillis);
            setDuration(status.durationMillis);
            setIsPlaying(status.isPlaying);
            if (status.didJustFinish) {
                setIsPlaying(false);
                setPosition(0);
            }
        }
    };

    useEffect(() => {
        return sound ? () => { sound.unloadAsync(); } : undefined;
    }, [sound]);

    const formatTime = (ms: number) => {
        const totalSeconds = Math.floor(ms / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    };

    return (
        <TouchableOpacity onPress={playPause} style={styles.audioBubble}>
            <FontAwesome5 name={isPlaying ? "pause" : "play"} size={14} color={isMe ? "#fff" : colors.primary} />
            <View style={[styles.audioBar, { backgroundColor: isMe ? "rgba(255,255,255,0.3)" : colors.border }]}>
                <View style={[styles.audioProgress, { width: `${(position / duration) * 100}%`, backgroundColor: isMe ? "#fff" : colors.primary }]} />
            </View>
            <Text style={[styles.audioTime, { color: isMe ? "#fff" : colors.textSecondary }]}>
                {formatTime(isPlaying ? position : duration || 0)}
            </Text>
        </TouchableOpacity>
    );
};

export const ChatScreen = ({ route, navigation }: any) => {
    const { deliveryId, recipientId, name, avatar } = route.params || {};
    const { user } = useAuthStore();
    const theme = useTheme();
    const { colors } = theme;

    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState('');
    const [loading, setLoading] = useState(false);
    const [recording, setRecording] = useState<Audio.Recording | null>(null);
    const [isRecording, setIsRecording] = useState(false);
    const [delivery, setDelivery] = useState<any>(null);
    const flatListRef = useRef<FlatList>(null);

    const isTransporter = user?.role === 'transporter';
    const isSubscribed = user?.subscription_status === 'active';
    const isPending = user?.subscription_status === 'pending';

    useEffect(() => {
        if (!deliveryId) {
            Alert.alert('Erreur', 'Pas de livraison associée.');
            navigation.goBack();
            return;
        }
        fetchMessages();
        fetchDeliveryDetails();
        const interval = setInterval(() => {
            fetchMessages();
            fetchDeliveryDetails();
        }, 4000);
        return () => clearInterval(interval);
    }, [deliveryId]);

    const fetchDeliveryDetails = () => {
        api.get(`/deliveries/${deliveryId}`)
            .then(res => setDelivery(res.data))
            .catch(err => console.log('Fetch delivery err:', err));
    };

    const fetchMessages = () => {
        api.get(`/messages/${deliveryId}`)
            .then(res => setMessages(res.data))
            .catch(err => console.log('Fetch err:', err));
    };

    const handleSend = async (fileData?: any) => {
        if (!inputText.trim() && !fileData) return;

        let actualRecipientId = recipientId;
        if (!actualRecipientId && messages.length > 0) {
            const otherMsg = messages.find(m => (m.sender_id || m.senderId) !== user?.id);
            if (otherMsg) actualRecipientId = otherMsg.sender_id || otherMsg.senderId;
        }

        if (!actualRecipientId) {
            Alert.alert('Erreur', 'Destinataire introuvable.');
            return;
        }

        try {
            let res;
            if (fileData) {
                const formData = new FormData();
                formData.append('recipient_id', actualRecipientId);
                if (inputText) formData.append('content', inputText);
                
                // Construct file object
                const uriParts = fileData.uri.split('.');
                const fileType = uriParts[uriParts.length - 1];
                
                formData.append('file', {
                    uri: Platform.OS === 'ios' ? fileData.uri.replace('file://', '') : fileData.uri,
                    name: `upload.${fileType}`,
                    type: fileData.mimeType || fileData.type || 'application/octet-stream',
                } as any);

                res = await api.post(`/messages/${deliveryId}`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
            } else {
                res = await api.post(`/messages/${deliveryId}`, {
                    content: inputText,
                    recipient_id: actualRecipientId
                });
            }

            setMessages(prev => [...prev, res.data]);
            setInputText('');
            setTimeout(() => flatListRef.current?.scrollToEnd(), 100);
        } catch (err: any) {
            const errMsg = err.response?.data?.error || "Erreur d'envoi";
            if (err.response?.data?.requiresSubscription) {
                Alert.alert(
                    '⛔ Accès Interdit',
                    'Votre compte Standard a atteint la limite de 3 voyages gratuits.\n\nPour continuer à répondre aux clients et valider de nouvelles livraisons, vous devez activer votre abonnement Premium.\n\n📞 Service Premium : +212 6 01 02 03 04',
                    [
                        { text: 'Annuler', style: 'cancel' },
                        { text: '📞 Appeler Support', onPress: () => Linking.openURL('tel:+212601020304') },
                        { text: 'Demander via Profil', onPress: requestSubscription }
                    ]
                );
            } else {
                Alert.alert('Erreur', errMsg);
            }
        }
    };

    const requestSubscription = async () => {
        try {
            setLoading(true);
            await api.post('/transporters/subscription/request');
            Alert.alert('Succès', 'Votre demande d\'abonnement a été envoyée.');
            useAuthStore.getState().updateUser({ subscription_status: 'pending' });
        } catch (err: any) {
            Alert.alert('Erreur', err.response?.data?.error || 'Impossible d\'envoyer la demande.');
        } finally {
            setLoading(false);
        }
    };

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            quality: 0.7,
        });

        if (!result.canceled) {
            handleSend({ uri: result.assets[0].uri, type: 'image/jpeg' });
        }
    };

    const pickDocument = async () => {
        const result = await DocumentPicker.getDocumentAsync({ type: '*/*' });
        if (!result.canceled) {
            handleSend({ uri: result.assets[0].uri, type: result.assets[0].mimeType });
        }
    };

    const startRecording = async () => {
        try {
            await Audio.requestPermissionsAsync();
            await Audio.setAudioModeAsync({
                allowsRecordingIOS: true,
                playsInSilentModeIOS: true,
            });
            const { recording } = await Audio.Recording.createAsync(
                Audio.RecordingOptionsPresets.HIGH_QUALITY
            );
            setRecording(recording);
            setIsRecording(true);
        } catch (err) {
            console.error('Failed to start recording', err);
        }
    };

    const stopRecording = async () => {
        if (!recording) return;
        setIsRecording(false);
        await recording.stopAndUnloadAsync();
        const uri = recording.getURI();
        setRecording(null);
        if (uri) {
            handleSend({ uri, type: 'audio/m4a' });
        }
    };

    const renderItem = ({ item }: { item: Message }) => {
        const isMe = (item.sender_id || item.senderId) === user?.id;
        const msgTime = item.created_at || item.timestamp;

        // Auto-generated system messages
        if (item.message_type === 'text' && item.content?.startsWith('🟢 STATUS:')) {
            return (
                <View style={styles.systemMessageContainer}>
                    <Text style={styles.systemMessageText}>
                         {item.content.replace('🟢 STATUS:', '').trim()}
                    </Text>
                </View>
            );
        }

        return (
            <View style={[styles.messageWrapper, isMe ? styles.myWrapper : styles.theirWrapper]}>
                {!isMe && <Text style={styles.senderLabel}>{item.sender_name}</Text>}
                <View style={[
                    styles.bubble,
                    isMe ? { backgroundColor: colors.primary } : { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }
                ]}>
                    {item.message_type === 'text' && (
                        <Text style={[styles.messageText, { color: isMe ? '#fff' : colors.text }]}>
                            {item.content}
                        </Text>
                    )}

                    {item.message_type === 'image' && (
                        <Image source={{ uri: UPLOADS_URL + item.content }} style={styles.messageImage} resizeMode="cover" />
                    )}

                    {item.message_type === 'audio' && (
                        <AudioPlayer url={item.content!} isMe={isMe} />
                    )}

                    {item.message_type === 'file' && (
                        <TouchableOpacity style={styles.fileRow} onPress={() => Alert.alert('Ouvrir fichier', 'Lien: ' + UPLOADS_URL + item.content)}>
                            <FontAwesome5 name="file-download" size={20} color={isMe ? "#fff" : colors.primary} />
                            <Text style={[styles.fileText, { color: isMe ? "#fff" : colors.text }]} numberOfLines={1}>
                                {item.content?.split('/').pop()}
                            </Text>
                        </TouchableOpacity>
                    )}

                    <Text style={[styles.timeText, { color: isMe ? 'rgba(255,255,255,0.7)' : colors.textSecondary }]}>
                        {msgTime ? new Date(msgTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </Text>
                </View>
            </View>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <LinearGradient colors={theme.isDarkMode ? ['#030B1A', '#0F1E35'] : ['#03234c', '#1E40AF']} style={styles.header}>
                <SafeAreaView edges={['top']}>
                    <View style={styles.headerContent}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                            <FontAwesome5 name="arrow-left" size={16} color="#fff" />
                        </TouchableOpacity>
                        <View style={styles.userInfo}>
                            {avatar ? <Image source={{ uri: avatar }} style={styles.headerAvatar} /> : (
                                <View style={[styles.headerAvatar, { backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }]}>
                                    <FontAwesome5 name="user" size={16} color="#fff" />
                                </View>
                            )}
                            <View>
                                <Text style={styles.userName}>{name || 'Chat'}</Text>
                                <Text style={styles.userStatus}>{delivery?.tracking_code || 'En ligne'}</Text>
                            </View>
                        </View>
                    </View>
                </SafeAreaView>
            </LinearGradient>

            {/* STATUS INDICATORS & ACTIONS */}
            {delivery && (
                <View style={styles.deliveryStatusBanner}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.statusTitle}>
                            Statut : {
                                delivery.status === 'Pending' ? 'Demande envoyée' :
                                delivery.status === 'Accepted' ? 'Ramassage à faire' :
                                delivery.status === 'In Transit' ? 'En transit' :
                                delivery.status === 'Delivered' ? 'Livré' : delivery.status
                            }
                        </Text>
                        <Text style={styles.statusSubtitle} numberOfLines={1}>
                            {delivery.origin} ➔ {delivery.destination}
                        </Text>
                    </View>

                    {isTransporter ? (
                        <View style={{ marginLeft: 10 }}>
                            {delivery.status === 'Pending' && (
                                <TouchableOpacity 
                                    style={[styles.actionBtn, { backgroundColor: colors.primary }]}
                                    onPress={() => updateDeliveryStatus('status', 'Accepted')}
                                >
                                    <FontAwesome5 name="check" size={12} color="#fff" style={{ marginRight: 6 }} />
                                    <Text style={styles.actionBtnText}>Accepter</Text>
                                </TouchableOpacity>
                            )}
                            {delivery.status === 'Accepted' && (
                                <TouchableOpacity 
                                    style={[styles.actionBtn, { backgroundColor: colors.warning }]}
                                    onPress={() => updateDeliveryStatus('pickup', 'Completed')}
                                >
                                    <FontAwesome5 name="box" size={12} color="#fff" style={{ marginRight: 6 }} />
                                    <Text style={styles.actionBtnText}>J'ai récupéré</Text>
                                </TouchableOpacity>
                            )}
                            {delivery.status === 'In Transit' && (
                                <TouchableOpacity 
                                    style={[styles.actionBtn, { backgroundColor: colors.success }]}
                                    onPress={() => updateDeliveryStatus('status', 'Delivered')}
                                >
                                    <FontAwesome5 name="flag-checkered" size={12} color="#fff" style={{ marginRight: 6 }} />
                                    <Text style={styles.actionBtnText}>Marquer Livré</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    ) : (
                        <View style={{ marginLeft: 10 }}>
                            {delivery.status === 'Pending' && <Text style={{ fontSize: 11, color: colors.warning }}>En attente d'accord...</Text>}
                            {delivery.status === 'Accepted' && <Text style={{ fontSize: 11, color: colors.primary }}>Ramassage prévu...</Text>}
                            {delivery.status === 'In Transit' && <Text style={{ fontSize: 11, color: colors.success }}>Le colis arrive !</Text>}
                            {delivery.status === 'Delivered' && <Text style={{ fontSize: 11, color: colors.textMuted }}>Terminé.</Text>}
                        </View>
                    )}
                </View>
            )}

            <FlatList
                ref={flatListRef}
                data={messages}
                keyExtractor={item => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
            />

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={80}>
                <View style={[styles.inputArea, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
                    <TouchableOpacity onPress={pickImage} style={styles.iconBtn}>
                        <FontAwesome5 name="image" size={18} color={colors.textSecondary} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={pickDocument} style={styles.iconBtn}>
                        <FontAwesome5 name="paperclip" size={18} color={colors.textSecondary} />
                    </TouchableOpacity>

                    <TextInput
                        style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                        placeholder="Message..."
                        placeholderTextColor={colors.textSecondary}
                        value={inputText}
                        onChangeText={setInputText}
                        multiline
                    />

                    {inputText.trim() ? (
                        <TouchableOpacity onPress={() => handleSend()} style={[styles.sendBtn, { backgroundColor: colors.primary }]}>
                            <FontAwesome5 name="paper-plane" size={16} color="#fff" />
                        </TouchableOpacity>
                    ) : (
                        <TouchableOpacity 
                            onLongPress={startRecording} 
                            onPressOut={stopRecording}
                            style={[styles.sendBtn, { backgroundColor: isRecording ? colors.danger : colors.primary }]}
                        >
                            <FontAwesome5 name="microphone" size={16} color="#fff" />
                        </TouchableOpacity>
                    )}
                </View>
                {isRecording && (
                    <View style={styles.recordingIndicator}>
                        <View style={styles.recordingDot} />
                        <Text style={{ color: colors.danger, fontWeight: '700' }}>RELEASE TO SEND AUDIO</Text>
                    </View>
                )}
            </KeyboardAvoidingView>
        </View>
    );

    function updateDeliveryStatus(endpoint: string, statusVal: string) {
        setLoading(true);
        const url = `/deliveries/${deliveryId}/${endpoint}`;
        const body = endpoint === 'status' ? { status: statusVal } : { pickup_status: statusVal };
        
        api.patch(url, body)
            .then(res => {
                fetchDeliveryDetails();
                // Send automated message in chat
                let msg = '🟢 STATUS: Statut mis à jour.';
                if (statusVal === 'Accepted') msg = '🟢 STATUS: Le transporteur a accepté la mission ! Le ramassage est prévu.';
                if (statusVal === 'Completed') msg = '🟢 STATUS: Le colis a été récupéré par le transporteur. En transit !';
                if (statusVal === 'Delivered') msg = '🟢 STATUS: Le colis est arrivé à destination.';
                
                api.post(`/messages/${deliveryId}`, {
                    content: msg,
                    recipient_id: recipientId
                });
                
                Alert.alert('Succès', 'Statut mis à jour');
            })
            .catch(err => {
                Alert.alert('Erreur', err.response?.data?.error || 'Erreur lors de la mise à jour');
            })
            .finally(() => setLoading(false));
    }
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingBottom: 12, paddingHorizontal: 15 },
    headerContent: { flexDirection: 'row', alignItems: 'center', paddingTop: 8 },
    backBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
    userInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', marginLeft: 8 },
    headerAvatar: { width: 36, height: 36, borderRadius: 18 },
    userName: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
    userStatus: { color: 'rgba(255,255,255,0.7)', fontSize: 11 },
    listContent: { padding: 15, paddingBottom: 20 },
    messageWrapper: { marginBottom: 12, maxWidth: '85%' },
    myWrapper: { alignSelf: 'flex-end' },
    theirWrapper: { alignSelf: 'flex-start' },
    senderLabel: { fontSize: 10, color: '#888', marginBottom: 2, marginLeft: 4 },
    bubble: { padding: 10, borderRadius: 16 },
    messageText: { fontSize: 15, lineHeight: 21 },
    messageImage: { width: 220, height: 220, borderRadius: 12, marginBottom: 4 },
    timeText: { fontSize: 9, alignSelf: 'flex-end', marginTop: 4 },
    inputArea: { flexDirection: 'row', alignItems: 'center', padding: 8, paddingBottom: Platform.OS === 'ios' ? 25 : 8, borderTopWidth: 1 },
    iconBtn: { padding: 10 },
    input: { flex: 1, borderRadius: 20, paddingHorizontal: 15, paddingVertical: 8, maxHeight: 100, borderWidth: 1, marginHorizontal: 4 },
    sendBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
    fileRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 4 },
    fileText: { fontSize: 14, flex: 1 },
    audioBubble: { flexDirection: 'row', alignItems: 'center', width: 200, gap: 10 },
    audioBar: { flex: 1, height: 4, borderRadius: 2, overflow: 'hidden' },
    audioProgress: { height: '100%' },
    audioTime: { fontSize: 10, width: 35 },
    recordingIndicator: { position: 'absolute', top: -40, left: 0, right: 0, height: 40, backgroundColor: 'rgba(255,255,255,0.9)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
    recordingDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: 'red' },
    lockedArea: { padding: 15, flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, gap: 12 },
    lockedText: { fontSize: 13, flex: 1 },
    pendingContainer: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    subscribeContainer: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
    subscribeBtn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 15 },
    subscribeBtnText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
    deliveryStatusBanner: {
        flexDirection: 'row', alignItems: 'center', padding: 12, 
        backgroundColor: 'rgba(0,0,0,0.03)', borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.05)',
        marginHorizontal: 10, borderRadius: 8, marginTop: 5
    },
    statusTitle: { fontSize: 13, fontWeight: 'bold', color: '#111827' },
    statusSubtitle: { fontSize: 11, color: '#6B7280', marginTop: 2 },
    actionBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 },
    actionBtnText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
    systemMessageContainer: { alignSelf: 'center', marginVertical: 8, backgroundColor: 'rgba(16, 185, 129, 0.1)', paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20 },
    systemMessageText: { fontSize: 11, color: '#10B981', fontWeight: 'bold' },
});
