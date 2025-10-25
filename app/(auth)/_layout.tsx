import { useAuth } from '@clerk/clerk-expo'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { Redirect, Stack, useRouter } from 'expo-router'
import React from 'react'
import {
    Animated,
    I18nManager,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native'

// Custom header component for auth screens
function AuthHeader({ title, showBack = false, onBackPress }: {
    title: string;
    showBack?: boolean;
    onBackPress?: () => void;
}) {
    return (
        <LinearGradient
            colors={['#1B1B1B', '#2A2A2A']}
            style={styles.header}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
        >
            <View style={styles.headerContent}>
                {showBack && (
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={onBackPress}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Ionicons
                            name={I18nManager.isRTL ? "arrow-forward" : "arrow-back"}
                            size={24}
                            color="#FFFFFF"
                        />
                    </TouchableOpacity>
                )}

                <Text style={styles.headerTitle}>{title}</Text>

                {/* Spacer for balance when back button is present */}
                {showBack && <View style={styles.headerSpacer} />}
            </View>

            {/* Decorative elements */}
            <View style={styles.headerDecoration}>
                <View style={[styles.decorationDot, styles.dot1]} />
                <View style={[styles.decorationDot, styles.dot2]} />
                <View style={[styles.decorationDot, styles.dot3]} />
            </View>
        </LinearGradient>
    )
}

export default function AuthRoutesLayout() {
    const { isSignedIn } = useAuth()
    const router = useRouter()
    const fadeAnim = React.useRef(new Animated.Value(0)).current

    React.useEffect(() => {
        // Fade in animation when component mounts
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
        }).start()
    }, [fadeAnim])

    if (isSignedIn) {
        return <Redirect href={'/'} />
    }

    const handleBackPress = () => {
        if (router.canGoBack()) {
            router.back()
        }
    }

    return (
        <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
            <Stack
                screenOptions={{
                    header: ({ route, options }) => {
                        const title = options.title || route.name
                        const showBack = router.canGoBack()

                        return (
                            <AuthHeader
                                title={title}
                                showBack={showBack}
                                onBackPress={handleBackPress}
                            />
                        )
                    },
                    contentStyle: styles.screenContent,
                }}
            >
                <Stack.Screen
                    name="sign-in"
                    options={{
                        title: "Welcome Back",
                        header: () => (
                            <AuthHeader
                                title="Welcome Back"
                                showBack={router.canGoBack()}
                                onBackPress={handleBackPress}
                            />
                        ),
                    }}
                />
                <Stack.Screen
                    name="sign-up"
                    options={{
                        title: "Create Account",
                        header: () => (
                            <AuthHeader
                                title="Create Account"
                                showBack={router.canGoBack()}
                                onBackPress={handleBackPress}
                            />
                        ),
                    }}
                />
            </Stack>

            {/* Background decorative elements */}
            <View style={styles.backgroundDecoration}>
                <View style={[styles.backgroundOrb, styles.orb1]} />
                <View style={[styles.backgroundOrb, styles.orb2]} />
                <View style={[styles.backgroundOrb, styles.orb3]} />
            </View>
        </Animated.View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1B1B1B',
    },
    header: {
        paddingTop: 60,
        paddingBottom: 20,
        paddingHorizontal: 24,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 8,
        overflow: 'hidden',
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFFFFF',
        textAlign: 'center',
        flex: 1,
        marginHorizontal: 12,
    },
    headerSpacer: {
        width: 40,
    },
    headerDecoration: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 30,
        paddingTop: 80,
    },
    decorationDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#FF3131',
        opacity: 0.6,
    },
    dot1: {
        transform: [{ translateY: 0 }],
    },
    dot2: {
        transform: [{ translateY: 10 }],
    },
    dot3: {
        transform: [{ translateY: 20 }],
    },
    screenContent: {
        backgroundColor: 'transparent',
    },
    backgroundDecoration: {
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
        opacity: 0.1,
        filter: 'blur(40px)',
    },
    orb1: {
        width: 300,
        height: 300,
        backgroundColor: '#FF3131',
        top: -150,
        right: -100,
    },
    orb2: {
        width: 200,
        height: 200,
        backgroundColor: '#FF6B6B',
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
})