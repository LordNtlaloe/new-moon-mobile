import { useOAuth, useSignIn } from "@clerk/clerk-expo"
import { Ionicons } from "@expo/vector-icons"
import { LinearGradient } from "expo-linear-gradient"
import * as Linking from "expo-linking"
import { Link, useRouter } from "expo-router"
import * as WebBrowser from "expo-web-browser"
import React from "react"
import {
    Alert,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from "react-native"

WebBrowser.maybeCompleteAuthSession()

export default function SignInScreen() {
    const { signIn, setActive, isLoaded } = useSignIn()
    const router = useRouter()

    const [emailAddress, setEmailAddress] = React.useState("")
    const [password, setPassword] = React.useState("")
    const [isLoading, setIsLoading] = React.useState(false)
    const [showPassword, setShowPassword] = React.useState(false)

    // ✅ Proper Clerk OAuth hooks
    const { startOAuthFlow: startGoogleOAuth } = useOAuth({
        strategy: "oauth_google",
    })
    const { startOAuthFlow: startAppleOAuth } = useOAuth({
        strategy: "oauth_apple",
    })

    const onGoogleSignIn = async () => {
        try {
            setIsLoading(true)
            const { createdSessionId, setActive } = await startGoogleOAuth({
                redirectUrl: Linking.createURL("/"),
            })

            if (createdSessionId && setActive) {
                await setActive({ session: createdSessionId })
                router.replace("/")
            } else {
                console.log("Google sign-in incomplete — user may need to finish sign-up flow")
            }
        } catch (err: any) {
            console.error("Google OAuth error", err)
            Alert.alert("Sign In Failed", "Failed to sign in with Google.")
        } finally {
            setIsLoading(false)
        }
    }

    const onAppleSignIn = async () => {
        try {
            setIsLoading(true)
            const { createdSessionId, setActive } = await startAppleOAuth({
                redirectUrl: Linking.createURL("/"),
            })

            if (createdSessionId && setActive) {
                await setActive({ session: createdSessionId })
                router.replace("/")
            } else {
                console.log("Apple sign-in incomplete — user may need to finish sign-up flow")
            }
        } catch (err: any) {
            console.error("Apple OAuth error", err)
            Alert.alert("Sign In Failed", "Failed to sign in with Apple.")
        } finally {
            setIsLoading(false)
        }
    }


    const onSignInPress = async () => {
        if (!isLoaded) return

        if (!emailAddress || !password) {
            Alert.alert("Error", "Please fill in all fields")
            return
        }

        setIsLoading(true)

        try {
            const signInAttempt = await signIn.create({
                identifier: emailAddress,
                password,
            })

            if (signInAttempt.status === "complete") {
                await setActive({ session: signInAttempt.createdSessionId })
                router.replace("/")
            } else {
                console.error(JSON.stringify(signInAttempt, null, 2))
                Alert.alert("Error", "Sign in failed. Please try again.")
            }
        } catch (err: any) {
            console.error(JSON.stringify(err, null, 2))
            Alert.alert(
                "Sign In Failed",
                err.errors?.[0]?.message || "An error occurred during sign in"
            )
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={styles.innerContainer}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.logoContainer}>
                            <LinearGradient colors={["#FF3131", "#FF6B6B"]} style={styles.logo}>
                                <Ionicons name="lock-closed" size={32} color="#FFFFFF" />
                            </LinearGradient>
                        </View>
                        <Text style={styles.title}>Welcome Back</Text>
                        <Text style={styles.subtitle}>
                            Sign in to continue your journey
                        </Text>
                    </View>

                    {/* Form */}
                    <View style={styles.formContainer}>
                        {/* Email */}
                        <View style={styles.inputContainer}>
                            <Ionicons
                                name="mail-outline"
                                size={20}
                                color="#666"
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={styles.textInput}
                                autoCapitalize="none"
                                autoComplete="email"
                                keyboardType="email-address"
                                value={emailAddress}
                                placeholder="Enter your email"
                                placeholderTextColor="#999"
                                onChangeText={setEmailAddress}
                            />
                        </View>

                        {/* Password */}
                        <View style={styles.inputContainer}>
                            <Ionicons
                                name="lock-closed-outline"
                                size={20}
                                color="#666"
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={styles.textInput}
                                value={password}
                                placeholder="Enter your password"
                                placeholderTextColor="#999"
                                secureTextEntry={!showPassword}
                                onChangeText={setPassword}
                            />
                            <TouchableOpacity
                                style={styles.eyeIcon}
                                onPress={() => setShowPassword(!showPassword)}
                            >
                                <Ionicons
                                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                                    size={20}
                                    color="#666"
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Forgot Password */}
                        <TouchableOpacity style={styles.forgotPassword}>
                            <Text style={styles.forgotPasswordText}>Forgot your password?</Text>
                        </TouchableOpacity>

                        {/* Sign In Button */}
                        <TouchableOpacity
                            style={[
                                styles.signInButton,
                                isLoading && styles.signInButtonDisabled,
                            ]}
                            onPress={onSignInPress}
                            disabled={isLoading}
                        >
                            <LinearGradient
                                colors={["#FF3131", "#FF6B6B"]}
                                style={styles.buttonGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                            >
                                {isLoading ? (
                                    <Ionicons name="refresh" size={20} color="#FFFFFF" />
                                ) : (
                                    <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
                                )}
                                <Text style={styles.signInButtonText}>
                                    {isLoading ? "Signing In..." : "Continue"}
                                </Text>
                            </LinearGradient>
                        </TouchableOpacity>

                        {/* Divider */}
                        <View style={styles.divider}>
                            <View style={styles.dividerLine} />
                            <Text style={styles.dividerText}>or</Text>
                            <View style={styles.dividerLine} />
                        </View>

                        {/* Social Buttons */}
                        <View style={styles.socialContainer}>
                            <TouchableOpacity
                                style={styles.socialButton}
                                onPress={onGoogleSignIn}
                                disabled={isLoading}
                            >
                                <Ionicons name="logo-google" size={20} color="#666" />
                                <Text style={styles.socialButtonText}>Google</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.socialButton}
                                onPress={onAppleSignIn}
                                disabled={isLoading}
                            >
                                <Ionicons name="logo-apple" size={20} color="#666" />
                                <Text style={styles.socialButtonText}>Apple</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Footer */}
                    <View style={styles.footer}>
                        <Text style={styles.footerText}>
                            Don&apos;t have an account?{" "}
                        </Text>
                        <Link href="/sign-up" asChild>
                            <TouchableOpacity>
                                <Text style={styles.signUpLink}>Sign up</Text>
                            </TouchableOpacity>
                        </Link>
                    </View>
                </View>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#1B1B1B",
    },
    innerContainer: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 60,
        paddingBottom: 40,
        justifyContent: "space-between",
    },
    header: {
        alignItems: "center",
        marginBottom: 40,
    },
    logoContainer: {
        marginBottom: 24,
    },
    logo: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#FF3131",
        shadowOffset: {
            width: 0,
            height: 8,
        },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    title: {
        fontSize: 32,
        fontWeight: "bold",
        color: "#FFFFFF",
        marginBottom: 8,
        textAlign: "center",
    },
    subtitle: {
        fontSize: 16,
        color: "#999",
        textAlign: "center",
        lineHeight: 22,
    },
    formContainer: {
        flex: 1,
        justifyContent: "center",
    },
    inputContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#2A2A2A",
        borderRadius: 16,
        marginBottom: 16,
        paddingHorizontal: 16,
        height: 56,
        borderWidth: 1,
        borderColor: "#333",
    },
    inputIcon: {
        marginRight: 12,
    },
    textInput: {
        flex: 1,
        color: "#FFFFFF",
        fontSize: 16,
        height: "100%",
    },
    eyeIcon: {
        padding: 4,
    },
    forgotPassword: {
        alignSelf: "flex-end",
        marginBottom: 24,
    },
    forgotPasswordText: {
        color: "#FF3131",
        fontSize: 14,
        fontWeight: "600",
    },
    signInButton: {
        borderRadius: 16,
        overflow: "hidden",
        marginBottom: 24,
        shadowColor: "#FF3131",
        shadowOffset: {
            width: 0,
            height: 8,
        },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    signInButtonDisabled: {
        opacity: 0.7,
    },
    buttonGradient: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 16,
        paddingHorizontal: 24,
    },
    signInButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "bold",
        marginLeft: 8,
    },
    divider: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 24,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: "#333",
    },
    dividerText: {
        color: "#666",
        paddingHorizontal: 16,
        fontSize: 14,
    },
    socialContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 12,
    },
    socialButton: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#2A2A2A",
        borderRadius: 16,
        paddingVertical: 14,
        borderWidth: 1,
        borderColor: "#333",
        gap: 8,
    },
    socialButtonText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "600",
    },
    footer: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        paddingTop: 20,
        borderTopWidth: 1,
        borderTopColor: "#333",
    },
    footerText: {
        color: "#999",
        fontSize: 14,
    },
    signUpLink: {
        color: "#FF3131",
        fontSize: 14,
        fontWeight: "bold",
    },
})
