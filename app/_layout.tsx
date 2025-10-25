// app/_layout.tsx
import { tokenCache } from '@/utils/cache';
import { ClerkLoaded, ClerkProvider, useAuth, useUser } from '@clerk/clerk-expo';
import { LogLevel, StreamVideo, StreamVideoClient, User } from '@stream-io/video-react-native-sdk';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

const apiKey = process.env.EXPO_PUBLIC_STREAM_VIDEO_API_KEY;

if (!apiKey) {
  throw new Error("Missing API Key, Please Add Your API Key In Your Environment Variables");
}

const localUrl = "http://localhost:3000";
const url = process.env.EXPO_PUBLIC_API_URL || localUrl;

// Component to handle Stream Video client initialization
function StreamVideoProvider({ children }: { children: React.ReactNode }) {
  const { isSignedIn } = useAuth();
  const { user: clerkUser } = useUser();
  const [videoClient, setVideoClient] = useState<StreamVideoClient | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const apiKey = process.env.EXPO_PUBLIC_STREAM_VIDEO_API_KEY;

  if (!apiKey) {
    throw new Error("Missing API Key, Please Add Your API Key In Your Environment Variables");
  }


  useEffect(() => {
    const initializeVideoClient = async () => {
      if (!isSignedIn || !clerkUser) {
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
  }, [isSignedIn, clerkUser]);

  // Show loading while initializing
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Initializing video service...</Text>
      </View>
    );
  }

  // If signed in but client failed to initialize, show error
  if (isSignedIn && !videoClient) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Failed to initialize video service</Text>
      </View>
    );
  }

  // If not signed in or client is ready, render children
  // If signed in and client is ready, wrap with StreamVideo
  if (isSignedIn && videoClient) {
    return (
      <StreamVideo client={videoClient}>
        {children}
      </StreamVideo>
    );
  }

  // If not signed in, just render children without StreamVideo
  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <ClerkProvider
      publishableKey={process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!}
      tokenCache={tokenCache}
    >
      <ClerkLoaded>
        <StreamVideoProvider>
          <Stack>
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="(stacks)" options={{ headerShown: false }} />
            <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
            <Stack.Screen name="index" options={{ headerShown: false }} />
          </Stack>
        </StreamVideoProvider>
      </ClerkLoaded>
    </ClerkProvider>
  );
}

const styles = StyleSheet.create({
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
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 16,
  },
});