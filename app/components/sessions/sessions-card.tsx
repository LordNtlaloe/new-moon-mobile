// app/components/sessions/SessionCard.tsx
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import React from 'react';
import {
    Alert,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface SessionCardProps {
    icon: string;
    title: string;
    date: string;
    isPreviousSession?: boolean;
    buttonIcon1?: string;
    buttonText?: string;
    handleClick: () => void;
    link: string;
    buttonIcon2?: string;
    buttonText2?: string;
    handleSecondaryClick?: () => void;
}

export default function SessionCard({
    icon,
    title,
    date,
    isPreviousSession,
    buttonIcon1,
    handleClick,
    link,
    buttonText,
    buttonIcon2,
    buttonText2,
    handleSecondaryClick,
}: SessionCardProps) {
    const copyToClipboard = async () => {
        await Clipboard.setStringAsync(link);
        Alert.alert('Success', 'Link copied to clipboard');
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Ionicons name={icon as any} size={24} color="#007AFF" />
                <View style={styles.titleContainer}>
                    <Text style={styles.title} numberOfLines={2}>{title}</Text>
                    <Text style={styles.date}>{date}</Text>
                </View>
            </View>

            <View style={styles.footer}>
                {!isPreviousSession && (
                    <View style={styles.buttonsContainer}>
                        <TouchableOpacity
                            style={[styles.button, styles.primaryButton]}
                            onPress={handleClick}
                        >
                            {buttonIcon1 && (
                                <Ionicons name={buttonIcon1 as any} size={16} color="#FFFFFF" />
                            )}
                            <Text style={styles.buttonText}>{buttonText}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.button, styles.secondaryButton]}
                            onPress={copyToClipboard}
                        >
                            <Ionicons name="copy-outline" size={16} color="#FFFFFF" />
                            <Text style={styles.buttonText}>Copy Link</Text>
                        </TouchableOpacity>

                        {handleSecondaryClick && (
                            <TouchableOpacity
                                style={[styles.button, styles.dangerButton]}
                                onPress={handleSecondaryClick}
                            >
                                {buttonIcon2 && (
                                    <Ionicons name={buttonIcon2 as any} size={16} color="#FFFFFF" />
                                )}
                                <Text style={styles.buttonText}>{buttonText2}</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#2C2C2E',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#3A3A3C',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    titleContainer: {
        flex: 1,
        marginLeft: 12,
    },
    title: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    date: {
        color: '#CCCCCC',
        fontSize: 14,
    },
    footer: {
        borderTopWidth: 1,
        borderTopColor: '#3A3A3C',
        paddingTop: 16,
    },
    buttonsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        gap: 6,
        flex: 1,
        minWidth: 100,
        justifyContent: 'center',
    },
    primaryButton: {
        backgroundColor: '#007AFF',
    },
    secondaryButton: {
        backgroundColor: '#48484A',
    },
    dangerButton: {
        backgroundColor: '#FF3B30',
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
    },
});