// app/(tabs)/upcoming.tsx
import CallList from '@/app/components/sessions/call-list';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function UpcomingScreen() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Upcoming Sessions</Text>
            <CallList type="upcoming" />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1C1C1E',
        padding: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 16,
    },
});