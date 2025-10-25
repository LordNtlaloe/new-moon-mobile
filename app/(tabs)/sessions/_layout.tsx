// app/(tabs)/sessions/_layout.tsx
import { useAuth, useUser } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { LogLevel, StreamVideo, StreamVideoClient, User } from "@stream-io/video-react-native-sdk";
import { Tabs } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, StyleSheet, Text, View } from 'react-native';

const apiKey = process.env.EXPO_PUBLIC_STREAM_VIDEO_API_KEY;

if (!apiKey) {
    throw new Error("Missing API Key, Please Add Your API Key In Your Environment Variables");
}

const localUrl = "http://localhost:3000";
// const tunnelUrl = "https://x2gp51zm-3000.uks1.devtunnels.ms"

const url = process.env.EXPO_PUBLIC_API_URL || localUrl;

export default function SessionsLayout() {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const { isSignedIn } = useAuth();
    const { user: clerkUser } = useUser();
    const [videoClient, setVideoClient] = useState<StreamVideoClient | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const initializeVideoClient = async () => {
            if (!isSignedIn || !clerkUser || !apiKey) {
                setIsLoading(false);
                return;
            }

            try {
                const user: User = {
                    id: clerkUser.id,
                    name: clerkUser.firstName || clerkUser.fullName || "",
                    image: clerkUser.imageUrl || ""
                };

                const tokenProvider = async () => {
                    try {
                        console.log("Fetching token for user:", clerkUser.id);

                        const response = await fetch(
                            `${url}/generateUserToken`, {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                userId: clerkUser.id,
                                name: clerkUser.fullName,
                                image: clerkUser.imageUrl,
                                email: clerkUser.primaryEmailAddress?.emailAddress
                            })
                        }
                        );

                        if (!response.ok) {
                            throw new Error(`HTTP error! status: ${response.status}`);
                        }

                        const data = await response.json();
                        console.log("Token received:", data.token ? "Yes" : "No");
                        return data.token;
                    } catch (error) {
                        console.error("Error fetching token:", error);
                        throw error;
                    }
                };

                const client = StreamVideoClient.getOrCreateInstance({
                    apiKey,
                    user,
                    tokenProvider,
                    options: {
                        logger: (logLevel: LogLevel, message: string, ...args: unknown[]) => { }
                    }
                });

                setVideoClient(client);
            } catch (error) {
                console.error("Error initializing video client:", error);
            } finally {
                setIsLoading(false);
            }
        };

        initializeVideoClient();

        // Start fade animation
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
        }).start();
    }, [isSignedIn, clerkUser, fadeAnim]);

    // Show loading while initializing
    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
                <Text style={styles.loadingText}>Initializing video client...</Text>
            </View>
        );
    }

    // Show error if not signed in
    if (!isSignedIn || !clerkUser) {
        return (
            <View style={styles.errorContainer}>
                <Ionicons name="videocam-off" size={64} color="#FF3B30" />
                <Text style={styles.errorText}>Please sign in to access sessions</Text>
            </View>
        );
    }

    return (
        <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
            <StreamVideo client={videoClient!}>
                <Tabs
                    screenOptions={{
                        headerShown: false,
                        tabBarStyle: {
                            backgroundColor: '#1C1C1E',
                            borderTopColor: '#333333',
                        },
                        tabBarActiveTintColor: '#007AFF',
                        tabBarInactiveTintColor: '#999999',
                    }}
                >
                    <Tabs.Screen
                        name="index"
                        options={{
                            title: 'Home',
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons name="home" size={size} color={color} />
                            ),
                        }}
                    />
                    <Tabs.Screen
                        name="upcoming"
                        options={{
                            title: 'Upcoming',
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons name="calendar" size={size} color={color} />
                            ),
                        }}
                    />
                    <Tabs.Screen
                        name="previous"
                        options={{
                            title: 'Previous',
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons name="time" size={size} color={color} />
                            ),
                        }}
                    />
                    <Tabs.Screen
                        name="recordings"
                        options={{
                            title: 'Recordings',
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons name="recording" size={size} color={color} />
                            ),
                        }}
                    />
                </Tabs>

                {/* Subtle Background Effects */}
                <View style={styles.backgroundEffects}>
                    <View style={[styles.backgroundOrb, styles.orb1]} />
                    <View style={[styles.backgroundOrb, styles.orb2]} />
                    <View style={[styles.backgroundOrb, styles.orb3]} />
                </View>
            </StreamVideo>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1B1B1B',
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
        marginTop: 16,
    },
    errorContainer: {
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
        marginTop: 16,
    },
    backgroundEffects: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: -1,
    },
    backgroundOrb: {
        position: 'absolute',
        borderRadius: 500,
        opacity: 0.05,
    },
    orb1: {
        width: 300,
        height: 300,
        backgroundColor: '#007AFF',
        top: -150,
        right: -100,
    },
    orb2: {
        width: 200,
        height: 200,
        backgroundColor: '#4CAF50',
        bottom: -50,
        left: -50,
    },
    orb3: {
        width: 150,
        height: 150,
        backgroundColor: '#FFFFFF',
        top: '40%',
        left: '60%',
    },
});