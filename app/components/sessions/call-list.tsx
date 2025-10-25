// app/components/sessions/CallList.tsx
import { useGetCalls } from '@/hooks/use-get-call';
import { Ionicons } from '@expo/vector-icons';
import { Call, CallRecording } from '@stream-io/video-react-native-sdk';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    FlatList,
    Modal,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Loader from '../../../components/ui/loader';
import SessionCard from './sessions-card';

interface CallListProps {
    type: 'ended' | 'upcoming' | 'recordings';
}

export default function CallList({ type }: CallListProps) {
    const router = useRouter();
    const { endedCalls, upcomingCalls, callRecordings, recordings, isLoading, deleteCall } = useGetCalls();
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [selectedCallId, setSelectedCallId] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    const getCalls = () => {
        switch (type) {
            case 'ended':
                return endedCalls;
            case 'recordings':
                return recordings.length > 0 ? recordings : callRecordings;
            case 'upcoming':
                return upcomingCalls;
            default:
                return [];
        }
    };

    const getNoCallsMessage = () => {
        switch (type) {
            case 'ended':
                return 'No Previous Calls';
            case 'upcoming':
                return 'No Upcoming Calls';
            case 'recordings':
                return 'No Recordings';
            default:
                return '';
        }
    };

    const handleDeleteCall = (callId: string) => {
        setSelectedCallId(callId);
        setShowDeleteConfirm(true);
    };

    const confirmDelete = async () => {
        if (selectedCallId) {
            try {
                await deleteCall(selectedCallId, type);
                setShowDeleteConfirm(false);
                setSelectedCallId(null);
                Alert.alert('Success', 'Item deleted successfully');
            } catch (error) {
                console.error('Failed to delete call:', error);
                Alert.alert('Error', 'Failed to delete item');
            }
        }
    };

    const cancelDelete = () => {
        setShowDeleteConfirm(false);
        setSelectedCallId(null);
    };

    const onRefresh = async () => {
        setRefreshing(true);
        // The useGetCalls hook will automatically refetch when dependencies change
        // We just need to wait a bit for the refresh to complete
        setTimeout(() => setRefreshing(false), 1000);
    };

    const handleCallPress = (session: Call | CallRecording) => {
        if (type === 'recordings') {
            // For recordings, open the recording URL
            const recording = session as CallRecording;
            if (recording.url) {
                // You might want to use Linking.openURL or a WebView here
                Alert.alert('Play Recording', `Would play: ${recording.url}`);
            }
        } else {
            // For calls, navigate to the call
            const call = session as Call;
            router.push(`/sessions/${call.id}`);
        }
    };

    const renderCallItem = ({ item }: { item: Call | CallRecording }) => {
        const isCall = 'id' in item;
        const isRecording = 'url' in item;

        let title = 'No Description';
        let date = 'No Date';
        let id = '';

        if (isCall) {
            title = item.state?.custom?.description || 'Session';
            date = item.state?.startsAt?.toLocaleString() || item.state?.createdAt?.toLocaleString() || 'No Date';
            id = item.id;
        } else if (isRecording) {
            title = item.filename?.substring(0, 20) || 'Recording';
            date = item.start_time?.toLocaleString() || 'No Date';
            id = item.url;
        }

        return (
            <SessionCard
                icon={
                    type === 'ended'
                        ? 'time-outline'
                        : type === 'upcoming'
                            ? 'calendar-outline'
                            : 'recording-outline'
                }
                title={title}
                date={date}
                isPreviousSession={type === 'ended'}
                link={
                    type === 'recordings' && isRecording
                        ? (item as CallRecording).url
                        : `/online-sessions/${id}`
                }
                buttonIcon1={type === 'recordings' ? 'play' : undefined}
                buttonText={type === 'recordings' ? 'Play' : 'Start'}
                handleClick={() => handleCallPress(item)}
                buttonIcon2="trash-outline"
                buttonText2="Delete"
                handleSecondaryClick={() => handleDeleteCall(id)}
            />
        );
    };

    if (isLoading && !refreshing) {
        return <Loader />;
    }

    const calls = getCalls();
    const noCallsMessage = getNoCallsMessage();

    return (
        <View style={styles.container}>
            <FlatList
                data={calls}
                renderItem={renderCallItem}
                keyExtractor={(item, index) => {
                    if ('id' in item) return item.id;
                    if ('url' in item) return item.url;
                    return `call-${index}`;
                }}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={['#007AFF']}
                        tintColor="#007AFF"
                    />
                }
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Ionicons
                            name={
                                type === 'ended' ? 'time-outline' :
                                    type === 'upcoming' ? 'calendar-outline' :
                                        'recording-outline'
                            }
                            size={64}
                            color="#666"
                        />
                        <Text style={styles.emptyText}>{noCallsMessage}</Text>
                        <Text style={styles.emptySubtext}>
                            {type === 'upcoming'
                                ? 'Scheduled sessions will appear here'
                                : type === 'recordings'
                                    ? 'Recorded sessions will appear here'
                                    : 'Completed sessions will appear here'
                            }
                        </Text>
                    </View>
                }
                contentContainerStyle={calls.length === 0 ? styles.emptyListContent : styles.listContent}
                showsVerticalScrollIndicator={false}
            />

            {/* Delete Confirmation Modal */}
            <Modal
                visible={showDeleteConfirm}
                transparent
                animationType="fade"
                onRequestClose={cancelDelete}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Ionicons name="warning" size={32} color="#FF9500" />
                            <Text style={styles.modalTitle}>Confirm Delete</Text>
                        </View>

                        <Text style={styles.modalMessage}>
                            Are you sure you want to delete this {type === 'recordings' ? 'recording' : 'session'}?
                            This action cannot be undone.
                        </Text>

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.cancelButton]}
                                onPress={cancelDelete}
                            >
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.deleteButton]}
                                onPress={confirmDelete}
                            >
                                <Ionicons name="trash" size={16} color="#FFFFFF" />
                                <Text style={styles.deleteButtonText}>Delete</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1C1C1E',
    },
    listContent: {
        padding: 16,
    },
    emptyListContent: {
        flex: 1,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 80,
        paddingHorizontal: 40,
    },
    emptyText: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: '600',
        marginTop: 16,
        marginBottom: 8,
        textAlign: 'center',
    },
    emptySubtext: {
        color: '#666666',
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 22,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: '#2C2C2E',
        borderRadius: 16,
        padding: 24,
        width: '100%',
        maxWidth: 400,
        borderWidth: 1,
        borderColor: '#3A3A3C',
    },
    modalHeader: {
        alignItems: 'center',
        marginBottom: 16,
    },
    modalTitle: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 8,
    },
    modalMessage: {
        color: '#CCCCCC',
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 24,
    },
    modalButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    modalButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 12,
        gap: 8,
    },
    cancelButton: {
        backgroundColor: '#48484A',
    },
    deleteButton: {
        backgroundColor: '#FF3B30',
    },
    cancelButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    deleteButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});