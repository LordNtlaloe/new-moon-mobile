// app/components/sessions/HomeCard.tsx
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface HomeCardProps {
    icon: string;
    title: string;
    description: string;
    onPress?: () => void;
}

export default function HomeCard({ icon, title, description, onPress }: HomeCardProps) {
    return (
        <TouchableOpacity style={styles.container} onPress={onPress}>
            <View style={styles.iconContainer}>
                <Ionicons name={icon as any} size={24} color="#FFFFFF" />
            </View>

            <View style={styles.textContainer}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.description}>{description}</Text>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#2C2C2E',
        borderRadius: 12,
        padding: 16,
        width: '48%',
        aspectRatio: 1,
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: '#3A3A3C',
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: 'rgba(120, 120, 128, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    textContainer: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    title: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    description: {
        color: '#CCCCCC',
        fontSize: 12,
        lineHeight: 16,
    },
});