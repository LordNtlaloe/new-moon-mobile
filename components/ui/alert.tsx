// app/components/ui/Alert.tsx
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface AlertProps {
    title: string;
    message?: string;
    type?: 'error' | 'warning' | 'info';
}

export default function Alert({ title, message, type = 'info' }: AlertProps) {
    const getIconName = () => {
        switch (type) {
            case 'error': return 'alert-circle';
            case 'warning': return 'warning';
            default: return 'information-circle';
        }
    };

    const getIconColor = () => {
        switch (type) {
            case 'error': return '#FF3B30';
            case 'warning': return '#FF9500';
            default: return '#007AFF';
        }
    };

    return (
        <View style={styles.container}>
            <Ionicons name={getIconName()} size={48} color={getIconColor()} />
            <Text style={styles.title}>{title}</Text>
            {message && <Text style={styles.message}>{message}</Text>}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        padding: 20,
    },
    title: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 16,
        marginBottom: 8,
        textAlign: 'center',
    },
    message: {
        color: '#CCCCCC',
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 22,
    },
});