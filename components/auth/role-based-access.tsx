// app/components/ui/RoleBasedAccess.tsx
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface RoleBasedAccessProps {
    children: React.ReactNode;
    allowedRoles: string[];
    userRole: string | null;
    fallback?: React.ReactNode;
}

export default function RoleBasedAccess({
    children,
    allowedRoles,
    userRole,
    fallback
}: RoleBasedAccessProps) {
    const hasAccess = userRole && allowedRoles.includes(userRole);

    if (!hasAccess) {
        return fallback || (
            <View style={styles.container}>
                <Ionicons name="lock-closed" size={64} color="#FF6B6B" />
                <Text style={styles.title}>Access Denied</Text>
                <Text style={styles.message}>
                    You don't have permission to access this page.
                </Text>
                <Text style={styles.required}>
                    Required roles: {allowedRoles.join(', ')}
                </Text>
            </View>
        );
    }

    return <>{children}</>;
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#1C1C1E',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginTop: 16,
        marginBottom: 8,
    },
    message: {
        color: '#CCCCCC',
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 8,
    },
    required: {
        color: '#666666',
        fontSize: 14,
        textAlign: 'center',
    },
});