// app/components/sessions/SessionTypeManager.tsx
import { useUser } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import {
    Call,
    MemberRequest,
    useStreamVideoClient,
} from '@stream-io/video-react-native-sdk';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

interface SessionTypeManagerProps {
    onSessionCreated?: (call: Call) => void;
}

export default function SessionTypeManager({ onSessionCreated }: SessionTypeManagerProps) {
    const { user } = useUser();
    const client = useStreamVideoClient();
    const router = useRouter();

    const [descriptionInput, setDescriptionInput] = useState('');
    const [startTimeInput, setStartTimeInput] = useState<Date | null>(null);
    const [participantsInput, setParticipantsInput] = useState('');
    const [showDescription, setShowDescription] = useState(false);
    const [isScheduled, setIsScheduled] = useState(false);
    const [isPrivate, setIsPrivate] = useState(false);
    const [showDateTimePicker, setShowDateTimePicker] = useState(false);
    const [call, setCall] = useState<Call | null>(null);

    const createSession = async () => {
        if (!client || !user) {
            Alert.alert('Error', 'Please sign in to create a session');
            return;
        }

        try {
            const id = crypto.randomUUID();
            const callType = isPrivate ? 'private-session' : 'default';
            const sessionCall = client.call(callType, id);

            let members: MemberRequest[] = [{ user_id: user.id, role: 'call_member' }];

            if (isPrivate && participantsInput.trim()) {
                const memberEmails = participantsInput.split(',').map(email => email.trim());
                // In a real app, you'd fetch user IDs from your backend
                const memberIds = await getUserIds(memberEmails);

                members = [
                    ...members,
                    ...memberIds.map((id: string) => ({
                        user_id: id,
                        role: 'call_member',
                    })),
                ].filter((v, i, a) => a.findIndex(v2 => v2.user_id === v.user_id) === i);
            }

            const startsAt = startTimeInput ? startTimeInput.toISOString() : new Date().toISOString();

            await sessionCall.getOrCreate({
                data: {
                    starts_at: startsAt,
                    members,
                    custom: {
                        description: showDescription ? descriptionInput : 'Instant Session',
                    },
                },
            });

            setCall(sessionCall);
            onSessionCreated?.(sessionCall);

            Alert.alert('Success', 'Session created successfully!');
        } catch (error: any) {
            console.error(error);
            Alert.alert('Error', 'Failed to create session. Please try again.');
        }
    };

    const getUserIds = async (emails: string[]): Promise<string[]> => {
        // Mock implementation - replace with your actual user ID lookup
        return emails.map(email => `user_${email.replace(/[^a-zA-Z0-9]/g, '_')}`);
    };

    const getMailToLink = (sessionLink: string, startsAt?: Date, description?: string) => {
        const startDateFormatted = startsAt ? startsAt.toLocaleString('en-US', {
            dateStyle: 'full',
            timeStyle: 'short',
        }) : undefined;

        const subject = 'Your Online Session' + (startDateFormatted ? ` - ${startDateFormatted}` : '');
        const body = `Session Link: ${sessionLink}.` +
            (startDateFormatted ? `\n\nSession Starts At: ${startDateFormatted}` : '') +
            (description ? `\n\nSession Details: ${description}` : '');

        return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };

    const copySessionLink = async () => {
        if (!call) return;

        const sessionLink = `${process.env.EXPO_PUBLIC_BASE_URL}/online-sessions/${call.id}`;
        await Clipboard.setStringAsync(sessionLink);
        Alert.alert('Success', 'Session link copied to clipboard!');
    };

    const sendEmailToParticipants = () => {
        if (!call) return;

        const sessionLink = `${process.env.EXPO_PUBLIC_BASE_URL}/online-sessions/${call.id}`;
        const mailToLink = getMailToLink(
            sessionLink,
            startTimeInput || undefined,
            showDescription ? descriptionInput : undefined
        );

        // In a real app, you might use Linking.openURL(mailToLink)
        Alert.alert('Email Participants', `Use this link to email participants: ${mailToLink}`);
    };

    // Fixed DateTimePicker onChange handler
    const handleDateTimeChange = (event: DateTimePickerEvent, date?: Date) => {
        setShowDateTimePicker(false);
        if (event.type === 'set' && date) {
            setStartTimeInput(date);
        }
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.title}>Create New Session</Text>

            {/* Description Input */}
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Session Info</Text>
                    <Switch
                        value={showDescription}
                        onValueChange={setShowDescription}
                        trackColor={{ false: '#767577', true: '#81b0ff' }}
                    />
                </View>
                {showDescription && (
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Enter session details..."
                        placeholderTextColor="#666"
                        value={descriptionInput}
                        onChangeText={setDescriptionInput}
                        multiline
                        numberOfLines={4}
                        maxLength={500}
                    />
                )}
            </View>

            {/* Start Time Input */}
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Session Start Time</Text>
                    <Switch
                        value={isScheduled}
                        onValueChange={setIsScheduled}
                        trackColor={{ false: '#767577', true: '#81b0ff' }}
                    />
                </View>
                {isScheduled && (
                    <>
                        <TouchableOpacity
                            style={styles.dateButton}
                            onPress={() => setShowDateTimePicker(true)}
                        >
                            <Ionicons name="calendar" size={20} color="#007AFF" />
                            <Text style={styles.dateButtonText}>
                                {startTimeInput
                                    ? startTimeInput.toLocaleString()
                                    : 'Select date and time'
                                }
                            </Text>
                        </TouchableOpacity>
                        {showDateTimePicker && (
                            <DateTimePicker
                                value={startTimeInput || new Date()}
                                mode="datetime"
                                display="default"
                                onChange={handleDateTimeChange}
                                minimumDate={new Date()}
                            />
                        )}
                    </>
                )}
            </View>

            {/* Participants Input */}
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Participants</Text>
                    <Switch
                        value={isPrivate}
                        onValueChange={setIsPrivate}
                        trackColor={{ false: '#767577', true: '#81b0ff' }}
                    />
                </View>
                {isPrivate && (
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Enter participants' emails, separated by commas"
                        placeholderTextColor="#666"
                        value={participantsInput}
                        onChangeText={setParticipantsInput}
                        multiline
                        numberOfLines={3}
                        maxLength={500}
                    />
                )}
            </View>

            {/* Create Session Button */}
            <TouchableOpacity style={styles.createButton} onPress={createSession}>
                <Ionicons name="videocam" size={20} color="#FFFFFF" />
                <Text style={styles.createButtonText}>Create Session</Text>
            </TouchableOpacity>

            {/* Session Link Section */}
            {call && (
                <View style={styles.sessionLinkSection}>
                    <Text style={styles.sessionLinkTitle}>Session Created!</Text>

                    <TouchableOpacity style={styles.linkButton} onPress={copySessionLink}>
                        <Ionicons name="link" size={20} color="#007AFF" />
                        <Text style={styles.linkText} numberOfLines={1}>
                            {`${process.env.EXPO_PUBLIC_BASE_URL}/online-sessions/${call.id}`}
                        </Text>
                        <Ionicons name="copy" size={16} color="#007AFF" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.linkButton, styles.emailButton]}
                        onPress={sendEmailToParticipants}
                    >
                        <Ionicons name="mail" size={20} color="#FF9500" />
                        <Text style={[styles.linkText, styles.emailText]}>
                            Send Email to Participants
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.createButton, styles.joinButton]}
                        onPress={() => router.push(`/sessions/${call.id}`)}
                    >
                        <Ionicons name="enter" size={20} color="#FFFFFF" />
                        <Text style={styles.createButtonText}>Join Session Now</Text>
                    </TouchableOpacity>
                </View>
            )}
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
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 24,
        textAlign: 'center',
    },
    section: {
        backgroundColor: '#2C2C2E',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#3A3A3C',
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    sectionTitle: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '600',
    },
    input: {
        backgroundColor: '#3A3A3C',
        color: '#FFFFFF',
        padding: 12,
        borderRadius: 8,
        fontSize: 16,
    },
    textArea: {
        minHeight: 80,
        textAlignVertical: 'top',
    },
    dateButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#3A3A3C',
        padding: 12,
        borderRadius: 8,
        gap: 8,
    },
    dateButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
    },
    createButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#007AFF',
        padding: 16,
        borderRadius: 12,
        gap: 8,
        marginTop: 8,
    },
    createButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    sessionLinkSection: {
        backgroundColor: '#2C2C2E',
        borderRadius: 12,
        padding: 16,
        marginTop: 16,
        borderWidth: 1,
        borderColor: '#3A3A3C',
    },
    sessionLinkTitle: {
        color: '#4CAF50',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 12,
        textAlign: 'center',
    },
    linkButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#3A3A3C',
        padding: 12,
        borderRadius: 8,
        marginBottom: 8,
        gap: 8,
    },
    linkText: {
        flex: 1,
        color: '#007AFF',
        fontSize: 14,
    },
    emailButton: {
        backgroundColor: 'rgba(255, 149, 0, 0.1)',
    },
    emailText: {
        color: '#FF9500',
    },
    joinButton: {
        backgroundColor: '#4CAF50',
        marginTop: 8,
    },
});