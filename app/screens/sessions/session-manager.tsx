// app/screens/sessions/SessionManager.tsx
import SessionSetup from '@/app/components/sessions/session-setup';
import SessionRoom from '@/app/components/sessions/sessions-room';
import { Ionicons } from '@expo/vector-icons';
import { Call, useCallStateHooks } from '@stream-io/video-react-native-sdk';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    BackHandler,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface SessionManagerProps {
    call: Call;
}

export default function SessionManager({ call }: SessionManagerProps) {
    const router = useRouter();
    const [isSetupComplete, setIsSetupComplete] = useState(false);
    const [sessionTitle, setSessionTitle] = useState('Session');

    const { useCallCustomData } = useCallStateHooks();
    const customData = useCallCustomData();

    useEffect(() => {
        const backHandler = BackHandler.addEventListener(
            'hardwareBackPress',
            handleBackPress
        );

        return () => backHandler.remove();
    }, [isSetupComplete]);

    useEffect(() => {
        if (customData?.title) {
            setSessionTitle(customData.title);
        }
    }, [customData]);

    const handleBackPress = () => {
        if (isSetupComplete) {
            Alert.alert(
                'Leave Session',
                'Are you sure you want to leave the session?',
                [
                    { text: 'Cancel', style: 'cancel' },
                    {
                        text: 'Leave',
                        style: 'destructive',
                        onPress: () => setIsSetupComplete(false)
                    },
                ]
            );
            return true;
        }
        return false;
    };

    const handleBackButtonPress = () => {
        if (isSetupComplete) {
            handleBackPress();
        } else {
            router.back();
        }
    };

    const getHeaderTitle = () => {
        if (isSetupComplete) {
            return sessionTitle || 'Session Room';
        }
        return 'Session Setup';
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={handleBackButtonPress}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
                </TouchableOpacity>

                <Text style={styles.headerTitle} numberOfLines={1}>
                    {getHeaderTitle()}
                </Text>

                <View style={styles.headerSpacer} />
            </View>

            {isSetupComplete ? (
                <SessionRoom call={call} />
            ) : (
                // Remove the call prop here since SessionSetup doesn't expect it
                <SessionSetup setIsSetupComplete={setIsSetupComplete} />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1C1C1E',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#333333',
        paddingTop: 50,
    },
    backButton: {
        padding: 8,
        borderRadius: 20,
    },
    headerTitle: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '600',
        flex: 1,
        textAlign: 'center',
        marginHorizontal: 8,
    },
    headerSpacer: {
        width: 40,
    },
});