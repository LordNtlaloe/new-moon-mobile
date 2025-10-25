// app/components/ui/Loader.tsx
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

export default function Loader() {
    return (
        <View style={styles.container}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.text}>Loading...</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#1C1C1E',
    },
    text: {
        color: '#FFFFFF',
        marginTop: 12,
        fontSize: 16,
    },
});