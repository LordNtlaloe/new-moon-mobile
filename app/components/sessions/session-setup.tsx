// app/components/sessions/SessionSetup.tsx
import { useClerk, useUser } from '@clerk/clerk-expo';
import {
    useCall,
    useCallStateHooks,
} from '@stream-io/video-react-native-sdk';
import { Audio } from 'expo-av';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface SessionSetupProps {
    setIsSetupComplete: (value: boolean) => void;
    initialGuestName?: string;
    onGuestNameChange?: (name: string) => void;
}

export default function SessionSetup({
    setIsSetupComplete,
    initialGuestName = '',
    onGuestNameChange,
}: SessionSetupProps) {
    const { isSignedIn, user } = useUser();
    const { openSignIn, openSignUp } = useClerk();
    const [guestName, setGuestName] = useState(initialGuestName);
    const [showGuestForm, setShowGuestForm] = useState(!!initialGuestName);
    const [isMicCamToggled, setIsMicCamToggled] = useState(false);
    const [hasMicrophonePermission, setHasMicrophonePermission] = useState<boolean | null>(null);
    const [isLoadingPermissions, setIsLoadingPermissions] = useState(true);
    const [cameraType, setCameraType] = useState<'front' | 'back'>('front');
    const cameraRef = useRef<CameraView>(null);
    const router = useRouter();
    const call = useCall();

    // Use Expo Camera permissions hook
    const [cameraPermission, requestCameraPermission] = useCameraPermissions();
    const hasCameraPermission = cameraPermission?.granted || false;

    // Use call state hooks to get camera and microphone status
    const { useCameraState, useMicrophoneState } = useCallStateHooks();
    const { camera } = useCameraState();
    const { microphone } = useMicrophoneState();

    // Request microphone permissions
    useEffect(() => {
        const requestMicrophonePermissions = async () => {
            try {
                console.log('Requesting microphone permissions...');
                const { status } = await Audio.requestPermissionsAsync();
                console.log('Microphone permission:', status);
                setHasMicrophonePermission(status === 'granted');
            } catch (error) {
                console.error('Error requesting microphone permissions:', error);
                setHasMicrophonePermission(false);
            }
        };

        const requestAllPermissions = async () => {
            setIsLoadingPermissions(true);
            try {
                // Request camera permissions if not already granted
                if (!cameraPermission?.granted) {
                    await requestCameraPermission();
                }
                
                // Request microphone permissions
                await requestMicrophonePermissions();
            } catch (error) {
                console.error('Error requesting permissions:', error);
            } finally {
                setIsLoadingPermissions(false);
            }
        };

        requestAllPermissions();
    }, []);

    // Update loading state based on permissions
    useEffect(() => {
        if (cameraPermission !== null && hasMicrophonePermission !== null) {
            setIsLoadingPermissions(false);
        }
    }, [cameraPermission, hasMicrophonePermission]);

    useEffect(() => {
        if (isMicCamToggled) {
            call?.camera.disable();
            call?.microphone.disable();
        } else {
            // Only enable if we have permissions
            if (hasCameraPermission) {
                call?.camera.enable();
            }
            if (hasMicrophonePermission) {
                call?.microphone.enable();
            }
        }
    }, [isMicCamToggled, call, hasCameraPermission, hasMicrophonePermission]);

    const handleJoin = async () => {
        if (!isSignedIn && !guestName.trim()) {
            Alert.alert('Error', 'Please enter your name to join as a guest');
            return;
        }

        if (!isSignedIn && guestName.trim()) {
            if (onGuestNameChange) {
                onGuestNameChange(guestName.trim());
            }
        }

        // Ensure we have permissions before joining
        if (!hasCameraPermission || !hasMicrophonePermission) {
            Alert.alert(
                'Permissions Required',
                'Camera and microphone permissions are required to join the session. Please grant permissions in your device settings.',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Open Settings', onPress: () => {
                        // This will open app settings where user can enable permissions
                        // Note: You might need to use Linking.openSettings() from react-native
                    }}
                ]
            );
            return;
        }

        try {
            await call?.join();
            setIsSetupComplete(true);
        } catch (error) {
            console.error('Error joining call:', error);
            Alert.alert('Error', 'Failed to join the session');
        }
    };

    const toggleCamera = async () => {
        if (!hasCameraPermission) {
            Alert.alert(
                'Camera Permission Required',
                'Camera permission is required to enable the camera. Please grant camera permission in your device settings.'
            );
            return;
        }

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
        if (!hasMicrophonePermission) {
            Alert.alert(
                'Microphone Permission Required',
                'Microphone permission is required to enable the microphone. Please grant microphone permission in your device settings.'
            );
            return;
        }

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

    const switchCamera = () => {
        setCameraType(current => (current === 'front' ? 'back' : 'front'));
    };

    const requestPermissionsAgain = async () => {
        setIsLoadingPermissions(true);
        try {
            // Request camera permissions
            if (cameraPermission && !cameraPermission.granted && cameraPermission.canAskAgain) {
                await requestCameraPermission();
            }

            // Request microphone permissions
            const { status } = await Audio.requestPermissionsAsync();
            setHasMicrophonePermission(status === 'granted');
        } catch (error) {
            console.error('Error requesting permissions again:', error);
        } finally {
            setIsLoadingPermissions(false);
        }
    };

    // Show loading while checking permissions
    if (isLoadingPermissions) {
        return (
            <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>Checking permissions...</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.title}>Session Setup</Text>

            {!isSignedIn && !showGuestForm && (
                <View style={styles.authSection}>
                    <Text style={styles.authText}>
                        Sign in to display your name to other participants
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
                    {/* Actual Camera Preview */}
                    <View style={styles.videoPreview}>
                        {hasCameraPermission ? (
                            <CameraView
                                ref={cameraRef}
                                style={styles.camera}
                                facing={cameraType}
                                mode="video"
                            >
                                <View style={styles.cameraOverlay}>
                                    <TouchableOpacity
                                        style={styles.switchCameraButton}
                                        onPress={switchCamera}
                                    >
                                        <Text style={styles.switchCameraText}>
                                            Switch Camera
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </CameraView>
                        ) : (
                            <View style={styles.permissionPlaceholder}>
                                <Text style={styles.videoPreviewText}>
                                    Camera Access Required
                                </Text>
                                <Text style={styles.videoPreviewSubtext}>
                                    Grant camera permission to enable video
                                </Text>
                                {cameraPermission?.canAskAgain && (
                                    <TouchableOpacity
                                        style={styles.permissionButton}
                                        onPress={requestPermissionsAgain}
                                    >
                                        <Text style={styles.permissionButtonText}>
                                            Grant Camera Permission
                                        </Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        )}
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
                                <Text style={styles.deviceSettingLabel}>
                                    Camera: {camera.enabled ? 'On' : 'Off'}
                                    {!hasCameraPermission && ' (No Permission)'}
                                </Text>
                                <TouchableOpacity
                                    style={[
                                        styles.deviceButton,
                                        camera.enabled ? styles.deviceButtonOff : styles.deviceButtonOn,
                                        !hasCameraPermission && styles.deviceButtonDisabled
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
                                <Text style={styles.deviceSettingLabel}>
                                    Microphone: {microphone.enabled ? 'On' : 'Off'}
                                    {!hasMicrophonePermission && ' (No Permission)'}
                                </Text>
                                <TouchableOpacity
                                    style={[
                                        styles.deviceButton,
                                        microphone.enabled ? styles.deviceButtonOff : styles.deviceButtonOn,
                                        !hasMicrophonePermission && styles.deviceButtonDisabled
                                    ]}
                                    onPress={toggleMicrophone}
                                    disabled={!hasMicrophonePermission}
                                >
                                    <Text style={styles.deviceButtonText}>
                                        {microphone.enabled ? 'Turn Off' : 'Turn On'}
                                    </Text>
                                </TouchableOpacity>
                            </View>

                            {(!hasCameraPermission || !hasMicrophonePermission) && (
                                <View style={styles.permissionSection}>
                                    <Text style={styles.permissionWarning}>
                                        Camera and microphone permissions are required for video calls
                                    </Text>
                                    <TouchableOpacity
                                        style={styles.permissionButton}
                                        onPress={requestPermissionsAgain}
                                    >
                                        <Text style={styles.permissionButtonText}>
                                            Grant Permissions
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>
                    </View>

                    <TouchableOpacity
                        style={[
                            styles.joinButton,
                            (!isSignedIn && !guestName.trim()) && styles.joinButtonDisabled,
                            (!hasCameraPermission || !hasMicrophonePermission) && styles.joinButtonDisabled,
                        ]}
                        onPress={handleJoin}
                        disabled={(!isSignedIn && !guestName.trim()) || !hasCameraPermission || !hasMicrophonePermission}
                    >
                        <Text style={styles.joinButtonText}>
                            {!hasCameraPermission || !hasMicrophonePermission
                                ? 'Permissions Required'
                                : isSignedIn
                                    ? `Join as ${user?.firstName || user?.username}`
                                    : guestName.trim()
                                        ? `Join as ${guestName.trim()}`
                                        : 'Enter name to join'
                            }
                        </Text>
                    </TouchableOpacity>
                </>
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
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#1C1C1E',
    },
    loadingText: {
        color: '#FFFFFF',
        fontSize: 16,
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
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#3A3A3C',
    },
    camera: {
        flex: 1,
    },
    cameraOverlay: {
        position: 'absolute',
        top: 0,
        right: 0,
        padding: 16,
    },
    switchCameraButton: {
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        padding: 8,
        borderRadius: 8,
    },
    switchCameraText: {
        color: '#FFFFFF',
        fontSize: 12,
    },
    permissionPlaceholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
    },
    videoPreviewText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 8,
        textAlign: 'center',
    },
    videoPreviewSubtext: {
        color: '#666666',
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 12,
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
    deviceSettingLabel: {
        color: '#FFFFFF',
        fontSize: 16,
        flex: 1,
        marginRight: 12,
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
    deviceButtonDisabled: {
        backgroundColor: '#666666',
    },
    deviceButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
    },
    permissionSection: {
        marginTop: 16,
        alignItems: 'center',
    },
    permissionWarning: {
        color: '#FF6B6B',
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 12,
    },
    permissionButton: {
        backgroundColor: '#007AFF',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 8,
    },
    permissionButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
    },
    joinButton: {
        backgroundColor: '#4CAF50',
        padding: 16,
        borderRadius: 12,
        width: '100%',
        alignItems: 'center',
    },
    joinButtonDisabled: {
        backgroundColor: '#666666',
    },
    joinButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});