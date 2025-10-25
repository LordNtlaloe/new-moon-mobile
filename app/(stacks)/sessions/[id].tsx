import SessionManager from '@/app/screens/sessions/session-manager';
import Loader from '@/components/ui/loader';
import { useGetCallById } from '@/hooks/use-get-calls-by-id';
import { StreamCall } from '@stream-io/video-react-native-sdk';
import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function SessionPage() {
    const { id } = useLocalSearchParams();
    const { call, isCallLoading } = useGetCallById(id as string);

    if (isCallLoading) {
        return <Loader />;
    }

    if (!call) {
        return (
            <View style={styles.container}>
                <Text style={styles.errorText}>Call Not Found</Text>
            </View>
        );
    }

    return (
        <StreamCall call={call}>
            <SessionManager call={call} />
        </StreamCall>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#1C1C1E',
        padding: 20,
    },
    errorText: {
        color: '#FFFFFF',
        fontSize: 18,
        textAlign: 'center',
    },
});