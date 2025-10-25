// app/(stack)/_layout.tsx
import { useAuth, useUser } from '@clerk/clerk-expo';
import { LogLevel, StreamVideo, StreamVideoClient, User } from '@stream-io/video-react-native-sdk';
import { Redirect, Stack } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, StyleSheet, Text, View } from 'react-native';

const apiKey = process.env.EXPO_PUBLIC_STREAM_VIDEO_API_KEY;

if (!apiKey) {
    throw new Error("Missing API Key, Please Add Your API Key In Your Environment Variables");
}

const localUrl = "http://localhost:3000";
const url = process.env.EXPO_PUBLIC_API_URL || localUrl;

// Client instance management
let globalVideoClient: StreamVideoClient | null = null;
let currentUserId: string | null = null;

// Memoized video client initialization
const initializeVideoClient = async (clerkUser: any): Promise<StreamVideoClient | null> => {
    if (!clerkUser || !apiKey) {
        return null;
    }

    try {
        const user: User = {
            id: clerkUser.id,
            name: clerkUser.firstName || clerkUser.fullName || "User",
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
                console.log("Token received successfully");
                return data.token;
            } catch (error) {
                console.error("Error fetching token:", error);
                throw error;
            }
        };

        // Create new client with proper options
        const client = new StreamVideoClient({
            apiKey,
            user,
            tokenProvider,
            options: {
                logLevel: 'error' as LogLevel,
            }
        });

        console.log("Video client initialized successfully");
        return client;
    } catch (error) {
        console.error("Error initializing video client:", error);
        return null;
    }
};

export default function StackLayout() {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const { isSignedIn } = useAuth();
    const { user: clerkUser } = useUser();
    const [videoClient, setVideoClient] = useState<StreamVideoClient | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const initializationRef = useRef(false);

    useEffect(() => {
        // Prevent multiple initializations
        if (initializationRef.current) return;

        const init = async () => {
            if (!isSignedIn || !clerkUser) {
                setIsLoading(false);
                return;
            }

            initializationRef.current = true;
            setIsLoading(true);

            try {
                // Check if we can reuse the global client for the same user
                if (globalVideoClient && currentUserId === clerkUser.id) {
                    console.log("Reusing existing video client for user:", clerkUser.id);
                    setVideoClient(globalVideoClient);
                } else {
                    // Clean up previous client if it exists for different user
                    if (globalVideoClient) {
                        console.log("Disconnecting existing client for different user");
                        await globalVideoClient.disconnectUser();
                        globalVideoClient = null;
                        currentUserId = null;
                    }

                    // Create new client
                    const client = await initializeVideoClient(clerkUser);
                    if (client) {
                        globalVideoClient = client;
                        currentUserId = clerkUser.id;
                        setVideoClient(client);
                    }
                }

                // Start fade animation after client is ready
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 800,
                    useNativeDriver: true,
                }).start();
            } catch (error) {
                console.error("Failed to initialize video client:", error);
            } finally {
                setIsLoading(false);
            }
        };

        init();

        // Cleanup function
        return () => {
            initializationRef.current = false;
        };
    }, [isSignedIn, clerkUser, fadeAnim]);

    // Handle user sign out
    useEffect(() => {
        if (!isSignedIn && videoClient) {
            console.log("User signed out, cleaning up video client");
            videoClient.disconnectUser();
            setVideoClient(null);
            globalVideoClient = null;
            currentUserId = null;
        }
    }, [isSignedIn, videoClient]);

    // Show loading while initializing
    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
                <Text style={styles.loadingText}>Setting up video call...</Text>
            </View>
        );
    }

    // Redirect if not signed in
    if (!isSignedIn || !clerkUser) {
        return <Redirect href={"/(auth)/sign-in"} />;
    }

    // Show error if client failed to initialize
    if (!videoClient) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>Failed to initialize video call</Text>
                <Text style={styles.errorSubtext}>
                    Please check your connection and try again
                </Text>
            </View>
        );
    }

    return (
        <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
            <StreamVideo client={videoClient}>
                <Stack
                    screenOptions={{
                        headerShown: false,
                        animation: 'fade',
                        animationDuration: 300,
                    }}
                >
                    <Stack.Screen
                        name="sessions/[id]"
                        options={{
                            title: 'Session',
                            presentation: 'fullScreenModal',
                            animation: 'slide_from_bottom',
                            animationDuration: 400,
                        }}
                    />
                </Stack>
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
        backgroundColor: '#1B1B1B',
        gap: 16,
    },
    loadingText: {
        color: '#FFFFFF',
        fontSize: 16,
        opacity: 0.8,
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#1B1B1B',
        padding: 20,
        gap: 12,
    },
    errorText: {
        color: '#FF3B30',
        fontSize: 18,
        fontWeight: '600',
        textAlign: 'center',
    },
    errorSubtext: {
        color: '#CCCCCC',
        fontSize: 14,
        textAlign: 'center',
        opacity: 0.8,
    },
});