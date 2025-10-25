// app/screens/sessions/index.tsx
import HomeCard from '@/app/components/sessions/home-card';
import Loader from '@/components/ui/loader';
import { useClerk, useUser } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Call, useStreamVideoClient } from '@stream-io/video-react-native-sdk';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function SessionTypeList() {
    const router = useRouter();
    const [sessionState, setSessionState] = useState<
        'isScheduleSession' | 'isJoiningSession' | 'isInstantSession' | undefined
    >(undefined);
    const [values, setValues] = useState({
        dateTime: new Date(),
        description: '',
        link: '',
    });
    const [callDetail, setCallDetail] = useState<Call>();
    const [userRole, setUserRole] = useState<string>('');
    const [isLoadingRole, setIsLoadingRole] = useState(true);
    const client = useStreamVideoClient();
    const { user, isSignedIn } = useUser();
    const { openSignIn } = useClerk();

    useEffect(() => {
        const fetchUserRole = async () => {
            setTimeout(() => {
                setUserRole('Trainer');
                setIsLoadingRole(false);
            }, 1000);
        };

        if (user) {
            fetchUserRole();
        } else {
            setIsLoadingRole(false);
        }
    }, [user]);

    const createSession = async () => {
        if (!client) {
            Alert.alert('Error', 'Video client not ready');
            return;
        }

        if (!isSignedIn) {
            openSignIn();
            return;
        }

        try {
            const id = crypto.randomUUID();
            const call = client.call('default', id);

            if (!call) throw new Error('Failed to create Session');

            const startsAt = values.dateTime.toISOString();
            const description = values.description || 'Instant Session';

            await call.getOrCreate({
                data: {
                    starts_at: startsAt,
                    custom: { description },
                },
            });

            setCallDetail(call);

            if (!values.description) {
                router.push(`/sessions/${call.id}`);
            }

            Alert.alert('Success', 'Session Created');
            setSessionState(undefined);
            setValues({ dateTime: new Date(), description: '', link: '' });
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to create Session');
        }
    };

    if (!client || isLoadingRole) return <Loader />;

    const allowedActions = userRole === 'Admin' || userRole === 'Trainer';

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.title}>Online Sessions</Text>

            <View style={styles.grid}>
                {allowedActions && (
                    <>
                        <HomeCard
                            icon="add-circle-outline"
                            title="New Session"
                            description="Start an instant Session"
                            onPress={() => setSessionState('isInstantSession')}
                        />
                        <HomeCard
                            icon="calendar-outline"
                            title="Schedule Session"
                            description="Plan your Session"
                            onPress={() => setSessionState('isScheduleSession')}
                        />
                    </>
                )}
                <HomeCard
                    icon="enter-outline"
                    title="Join Session"
                    description="via invitation link"
                    onPress={() => setSessionState('isJoiningSession')}
                />
                <HomeCard
                    icon="recording-outline"
                    title="View Recordings"
                    description="Session Recordings"
                    onPress={() => router.push('/(tabs)/sessions/recordings')}
                />
            </View>

            <Modal
                visible={sessionState === 'isScheduleSession'}
                animationType="slide"
                presentationStyle="pageSheet"
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Schedule Session</Text>
                        <TouchableOpacity onPress={() => setSessionState(undefined)}>
                            <Ionicons name="close" size={24} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.modalContent}>
                        <Text style={styles.label}>Description</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Add a description"
                            placeholderTextColor="#666"
                            value={values.description}
                            onChangeText={(text) => setValues({ ...values, description: text })}
                            multiline
                            numberOfLines={3}
                        />

                        <Text style={styles.label}>Date and Time</Text>
                        <DateTimePicker
                            value={values.dateTime}
                            mode="datetime"
                            display="default"
                            onChange={(event, date) => {
                                if (date) setValues({ ...values, dateTime: date });
                            }}
                            style={styles.datePicker}
                        />
                    </ScrollView>

                    <View style={styles.modalButtons}>
                        <TouchableOpacity
                            style={[styles.modalButton, styles.cancelButton]}
                            onPress={() => setSessionState(undefined)}
                        >
                            <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.modalButton, styles.createButton]}
                            onPress={createSession}
                        >
                            <Text style={styles.createButtonText}>Create Session</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            <Modal
                visible={sessionState === 'isJoiningSession'}
                animationType="slide"
                presentationStyle="pageSheet"
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Join Session</Text>
                        <TouchableOpacity onPress={() => setSessionState(undefined)}>
                            <Ionicons name="close" size={24} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.modalContent}>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter session link or ID"
                            placeholderTextColor="#666"
                            value={values.link}
                            onChangeText={(text) => setValues({ ...values, link: text })}
                        />
                    </View>

                    <View style={styles.modalButtons}>
                        <TouchableOpacity
                            style={[styles.modalButton, styles.cancelButton]}
                            onPress={() => setSessionState(undefined)}
                        >
                            <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.modalButton, styles.joinButton]}
                            onPress={() => {
                                if (values.link) {
                                    router.push(`/sessions/${values.link}`);
                                    setSessionState(undefined);
                                } else {
                                    Alert.alert('Error', 'Please enter a session link');
                                }
                            }}
                        >
                            <Text style={styles.joinButtonText}>Join Session</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            <Modal
                visible={sessionState === 'isInstantSession'}
                animationType="slide"
                presentationStyle="pageSheet"
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Start Instant Session</Text>
                        <TouchableOpacity onPress={() => setSessionState(undefined)}>
                            <Ionicons name="close" size={24} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.modalContent}>
                        <Text style={styles.modalDescription}>
                            Start an instant video session immediately. Participants can join using the session link.
                        </Text>
                    </View>

                    <View style={styles.modalButtons}>
                        <TouchableOpacity
                            style={[styles.modalButton, styles.cancelButton]}
                            onPress={() => setSessionState(undefined)}
                        >
                            <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.modalButton, styles.startButton]}
                            onPress={createSession}
                        >
                            <Text style={styles.startButtonText}>Start Session</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1C1C1E',
    },
    content: {
        padding: 16,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 24,
        textAlign: 'center',
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        justifyContent: 'space-between',
    },
    modalContainer: {
        flex: 1,
        backgroundColor: '#1C1C1E',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#333333',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    modalContent: {
        flex: 1,
        padding: 16,
    },
    modalDescription: {
        color: '#CCCCCC',
        fontSize: 16,
        lineHeight: 24,
        textAlign: 'center',
    },
    label: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#2C2C2E',
        color: '#FFFFFF',
        padding: 12,
        borderRadius: 8,
        fontSize: 16,
        marginBottom: 16,
    },
    textArea: {
        minHeight: 100,
        textAlignVertical: 'top',
    },
    datePicker: {
        marginBottom: 16,
    },
    modalButtons: {
        flexDirection: 'row',
        padding: 16,
        gap: 12,
        borderTopWidth: 1,
        borderTopColor: '#333333',
    },
    modalButton: {
        flex: 1,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: '#48484A',
    },
    createButton: {
        backgroundColor: '#007AFF',
    },
    joinButton: {
        backgroundColor: '#007AFF',
    },
    startButton: {
        backgroundColor: '#4CAF50',
    },
    cancelButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    createButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    joinButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    startButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});