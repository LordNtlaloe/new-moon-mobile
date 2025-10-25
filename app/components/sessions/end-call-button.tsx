// app/components/sessions/EndCallButton.tsx
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    Alert,
    StyleSheet,
    TouchableOpacity
} from 'react-native';

interface EndCallButtonProps {
    onLeave: () => void;
}

export default function EndCallButton({ onLeave }: EndCallButtonProps) {
    const handleEndCall = () => {
        Alert.alert(
            'Leave Session',
            'Are you sure you want to leave the session?',
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: 'Leave',
                    style: 'destructive',
                    onPress: onLeave,
                },
            ]
        );
    };

    return (
        <TouchableOpacity
            style={styles.endCallButton}
            onPress={handleEndCall}
        >
            <Ionicons name="call" size={24} color="#FFFFFF" />
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    endCallButton: {
        padding: 12,
        borderRadius: 8,
        backgroundColor: '#FF3B30',
    },
});