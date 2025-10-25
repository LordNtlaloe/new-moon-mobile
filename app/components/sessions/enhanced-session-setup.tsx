// app/components/sessions/EnhancedSessionSetup.tsx
import { useClerk, useUser } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import {
    useCall,
    useCallStateHooks,
} from '@stream-io/video-react-native-sdk';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import SessionTypeManager from './session-type';

interface EnhancedSessionSetupProps {
    setIsSetupComplete: (value: boolean) => void;
    initialGuestName?: string;
    onGuestNameChange?: (name: string) => void;
    sessionType?: 'instant' | 'scheduled' | 'private';
}

export default function EnhancedSessionSetup({
    setIsSetupComplete,
    initialGuestName = '',
    onGuestNameChange,
    sessionType,
}: EnhancedSessionSetupProps) {
    const { isSignedIn, user } = useUser();
    const { openSignIn, openSignUp } = useClerk();
    const [guestName, setGuestName] = useState(initialGuestName);
    const [showGuestForm, setShowGuestForm] = useState(!!initialGuestName);
    const [isMicCamToggled, setIsMicCamToggled] = useState(false);
    const [showSessionCreator, setShowSessionCreator] = useState(false);
    const router = useRouter();
    const params = useLocalSearchParams();
    const call = useCall();

    const { useCallEndedAt, useCallStartsAt, useCameraState, useMicrophoneState } = useCallStateHooks();
    const callStartsAt = useCallStartsAt();
    const callEndedAt = useCallEndedAt();
    const { camera, hasBrowserPermission: hasCameraPermission } = useCameraState();
    const { microphone, hasBrowserPermission: hasMicPermission } = useMicrophoneState();

    const callTimeNotArrived = callStartsAt && new Date(callStartsAt) > new Date();
    const callHasEnded = !!callEndedAt;

    useEffect(() => {
        if (isMicCamToggled) {
            call?.camera.disable();
            call?.microphone.disable();
        } else {
            call?.camera.enable();
            call?.microphone.enable();
        }
    }, [isMicCamToggled, call]);

    // Auto-show session creator for specific session types
    useEffect(() => {
        if (sessionType && isSignedIn) {
            setShowSessionCreator(true);
        }
    }, [sessionType, isSignedIn]);

    const handleJoin = () => {
        if (!isSignedIn && !guestName.trim()) {
            Alert.alert('Error', 'Please enter your name to join as a guest');
            return;
        }

        if (!isSignedIn && guestName.trim()) {
            if (onGuestNameChange) {
                onGuestNameChange(guestName.trim());
            }
        }

        call?.join();
        setIsSetupComplete(true);
    };

    const handleSessionCreated = (createdCall: any) => {
        setShowSessionCreator(false);
        // Optionally auto-join the created session
        // router.push(`/online-sessions/${createdCall.id}`);
    };

    const toggleCamera = async () => {
        try {
            if (camera.enabled) {
                await call?.camera.disable();
            } else {
                await call?.camera.enable();
            }
        } catch (error) {
            console.error('Error toggling camera:', error);
            Alert.alert('Error', 'Failed to toggle camera');
        }
    };

    const toggleMicrophone = async () => {
        try {
            if (microphone.enabled) {
                await call?.microphone.disable();
            } else {
                await call?.microphone.enable();
            }
        } catch (error) {
            console.error('Error toggling microphone:', error);
            Alert.alert('Error', 'Failed to toggle microphone');
        }
    };

    if (callTimeNotArrived) {
        return (
            <View style={styles.alertContainer}>
                <Ionicons name="time-outline" size={64} color="#FFA500" />
                <Text style={styles.alertTitle}>Session Not Started</Text>
                <Text style={styles.alertMessage}>
                    Your session has not started yet.{'\n'}
                    It is scheduled for {callStartsAt.toLocaleString()}
                </Text>
            </View>
        );
    }

    if (callHasEnded) {
        return (
            <View style={styles.alertContainer}>
                <Ionicons name="call" size={64} color="#FF3B30" />
                <Text style={styles.alertTitle}>Call Ended</Text>
                <Text style={styles.alertMessage}>
                    The call has been ended by the host
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Session Creator Modal */}
            <Modal
                visible={showSessionCreator}
                animationType="slide"
                presentationStyle="pageSheet"
                onRequestClose={() => setShowSessionCreator(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Create Session</Text>
                        <TouchableOpacity
                            onPress={() => setShowSessionCreator(false)}
                            style={styles.closeButton}
                        >
                            <Ionicons name="close" size={24} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>
                    <SessionTypeManager onSessionCreated={handleSessionCreated} />
                </View>
            </Modal>

            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.title}>Session Setup</Text>

                {/* Create Session Button for Signed-in Users */}
                {isSignedIn && !showSessionCreator && (
                    <TouchableOpacity
                        style={styles.createSessionButton}
                        onPress={() => setShowSessionCreator(true)}
                    >
                        <Ionicons name="add-circle" size={24} color="#FFFFFF" />
                        <Text style={styles.createSessionButtonText}>Create New Session</Text>
                    </TouchableOpacity>
                )}

                {!isSignedIn && !showGuestForm && (
                    <View style={styles.authSection}>
                        <Text style={styles.authText}>
                            Sign in to create sessions or display your name
                        </Text>
                        <View style={styles.authButtons}>
                            <TouchableOpacity
                                style={styles.authButton}
                                onPress={() => openSignIn()}
                            >
                                <Text style={styles.authButtonText}>Sign In</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.authButton, styles.signUpButton]}
                                onPress={() => openSignUp()}
                            >
                                <Text style={styles.signUpButtonText}>Create Account</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.authButton, styles.guestButton]}
                                onPress={() => setShowGuestForm(true)}
                            >
                                <Text style={styles.guestButtonText}>Continue as Guest</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {(isSignedIn || showGuestForm) && (
                    <>
                        {/* Custom Video Preview Placeholder */}
                        <View style={styles.videoPreview}>
                            <Ionicons name="videocam" size={48} color="#666" />
                            <Text style={styles.videoPreviewText}>Camera Preview</Text>
                            <Text style={styles.videoPreviewSubtext}>
                                Camera will activate when you join the session
                            </Text>
                        </View>

                        {!isSignedIn && (
                            <View style={styles.guestForm}>
                                <Text style={styles.label}>Your Display Name</Text>
                                <TextInput
                                    style={styles.input}
                                    value={guestName}
                                    onChangeText={setGuestName}
                                    placeholder="Enter your name"
                                    placeholderTextColor="#666"
                                />
                                <Text style={styles.helperText}>
                                    This name will be visible to other participants
                                </Text>
                                {!guestName.trim() && (
                                    <Text style={styles.warningText}>
                                        Please enter a name to continue
                                    </Text>
                                )}
                            </View>
                        )}

                        <View style={styles.settingsSection}>
                            <View style={styles.settingRow}>
                                <Text style={styles.settingLabel}>
                                    Join with mic and camera off
                                </Text>
                                <Switch
                                    value={isMicCamToggled}
                                    onValueChange={setIsMicCamToggled}
                                    trackColor={{ false: '#767577', true: '#4CAF50' }}
                                />
                            </View>

                            {/* Custom Device Settings */}
                            <View style={styles.deviceSettings}>
                                <Text style={styles.deviceSettingsTitle}>Device Settings</Text>

                                <View style={styles.deviceSettingRow}>
                                    <View style={styles.deviceInfo}>
                                        <Ionicons
                                            name="camera"
                                            size={20}
                                            color={camera.enabled ? '#4CAF50' : '#FF3B30'}
                                        />
                                        <Text style={styles.deviceSettingLabel}>
                                            Camera: {camera.enabled ? 'On' : 'Off'}
                                        </Text>
                                    </View>
                                    <TouchableOpacity
                                        style={[
                                            styles.deviceButton,
                                            camera.enabled ? styles.deviceButtonOff : styles.deviceButtonOn
                                        ]}
                                        onPress={toggleCamera}
                                        disabled={!hasCameraPermission}
                                    >
                                        <Text style={styles.deviceButtonText}>
                                            {camera.enabled ? 'Turn Off' : 'Turn On'}
                                        </Text>
                                    </TouchableOpacity>
                                </View>

                                <View style={styles.deviceSettingRow}>
                                    <View style={styles.deviceInfo}>
                                        <Ionicons
                                            name="mic"
                                            size={20}
                                            color={microphone.enabled ? '#4CAF50' : '#FF3B30'}
                                        />
                                        <Text style={styles.deviceSettingLabel}>
                                            Microphone: {microphone.enabled ? 'On' : 'Off'}
                                        </Text>
                                    </View>
                                    <TouchableOpacity
                                        style={[
                                            styles.deviceButton,
                                            microphone.enabled ? styles.deviceButtonOff : styles.deviceButtonOn
                                        ]}
                                        onPress={toggleMicrophone}
                                        disabled={!hasMicPermission}
                                    >
                                        <Text style={styles.deviceButtonText}>
                                            {microphone.enabled ? 'Turn Off' : 'Turn On'}
                                        </Text>
                                    </TouchableOpacity>
                                </View>

                                {(!hasCameraPermission || !hasMicPermission) && (
                                    <Text style={styles.permissionWarning}>
                                        Please grant camera and microphone permissions in your device settings
                                    </Text>
                                )}
                            </View>
                        </View>

                        <TouchableOpacity
                            style={[
                                styles.joinButton,
                                (!isSignedIn && !guestName.trim()) && styles.joinButtonDisabled,
                            ]}
                            onPress={handleJoin}
                            disabled={!isSignedIn && !guestName.trim()}
                        >
                            <Ionicons name="enter" size={20} color="#FFFFFF" />
                            <Text style={styles.joinButtonText}>
                                {isSignedIn
                                    ? `Join as ${user?.firstName || user?.username}`
                                    : guestName.trim()
                                        ? `Join as ${guestName.trim()}`
                                        : 'Enter name to join'}
                            </Text>
                        </TouchableOpacity>
                    </>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1C1C1E',
    },
    content: {
        padding: 20,
        alignItems: 'center',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 30,
        textAlign: 'center',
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
    closeButton: {
        padding: 4,
    },
    createSessionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#007AFF',
        padding: 16,
        borderRadius: 12,
        marginBottom: 20,
        gap: 8,
        width: '100%',
        justifyContent: 'center',
    },
    createSessionButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    authSection: {
        width: '100%',
        alignItems: 'center',
        marginBottom: 30,
    },
    authText: {
        color: '#CCCCCC',
        textAlign: 'center',
        marginBottom: 20,
        fontSize: 16,
    },
    authButtons: {
        width: '100%',
        gap: 12,
    },
    authButton: {
        backgroundColor: '#007AFF',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    authButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    signUpButton: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#007AFF',
    },
    signUpButtonText: {
        color: '#007AFF',
    },
    guestButton: {
        backgroundColor: '#333333',
    },
    guestButtonText: {
        color: '#FFFFFF',
    },
    videoPreview: {
        width: '100%',
        height: 200,
        borderRadius: 12,
        marginBottom: 20,
        backgroundColor: '#2C2C2E',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#3A3A3C',
    },
    videoPreviewText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
        marginTop: 12,
    },
    videoPreviewSubtext: {
        color: '#666666',
        fontSize: 14,
        textAlign: 'center',
        marginTop: 4,
    },
    guestForm: {
        width: '100%',
        marginBottom: 20,
    },
    label: {
        color: '#FFFFFF',
        fontSize: 16,
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#333333',
        color: '#FFFFFF',
        padding: 12,
        borderRadius: 8,
        fontSize: 16,
    },
    helperText: {
        color: '#666666',
        fontSize: 12,
        marginTop: 4,
    },
    warningText: {
        color: '#FF6B6B',
        fontSize: 12,
        marginTop: 4,
    },
    settingsSection: {
        width: '100%',
        marginBottom: 30,
    },
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    settingLabel: {
        color: '#FFFFFF',
        fontSize: 16,
        flex: 1,
        marginRight: 16,
    },
    deviceSettings: {
        backgroundColor: '#2C2C2E',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: '#3A3A3C',
    },
    deviceSettingsTitle: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 16,
    },
    deviceSettingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    deviceInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        gap: 8,
    },
    deviceSettingLabel: {
        color: '#FFFFFF',
        fontSize: 16,
    },
    deviceButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        minWidth: 80,
        alignItems: 'center',
    },
    deviceButtonOn: {
        backgroundColor: '#4CAF50',
    },
    deviceButtonOff: {
        backgroundColor: '#FF3B30',
    },
    deviceButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
    },
    permissionWarning: {
        color: '#FF6B6B',
        fontSize: 12,
        marginTop: 8,
        textAlign: 'center',
    },
    joinButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#4CAF50',
        padding: 16,
        borderRadius: 12,
        width: '100%',
        justifyContent: 'center',
        gap: 8,
    },
    joinButtonDisabled: {
        backgroundColor: '#666666',
    },
    joinButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    alertContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#1C1C1E',
    },
    alertTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginTop: 16,
        marginBottom: 8,
        textAlign: 'center',
    },
    alertMessage: {
        color: '#CCCCCC',
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 24,
    },
});