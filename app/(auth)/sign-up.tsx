import { useSignUp } from '@clerk/clerk-expo'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { Link, useRouter } from 'expo-router'
import * as React from 'react'
import {
    Alert,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View
} from 'react-native'

export default function SignUpScreen() {
    const { isLoaded, signUp, setActive } = useSignUp()
    const router = useRouter()

    const [emailAddress, setEmailAddress] = React.useState('')
    const [password, setPassword] = React.useState('')
    const [confirmPassword, setConfirmPassword] = React.useState('')
    const [pendingVerification, setPendingVerification] = React.useState(false)
    const [code, setCode] = React.useState('')
    const [isLoading, setIsLoading] = React.useState(false)
    const [showPassword, setShowPassword] = React.useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = React.useState(false)

    // Handle submission of sign-up form
    const onSignUpPress = async () => {
        if (!isLoaded) return

        if (!emailAddress || !password || !confirmPassword) {
            Alert.alert('Error', 'Please fill in all fields')
            return
        }

        if (password !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match')
            return
        }

        if (password.length < 8) {
            Alert.alert('Error', 'Password must be at least 8 characters long')
            return
        }

        setIsLoading(true)

        try {
            await signUp.create({
                emailAddress,
                password,
            })

            await signUp.prepareEmailAddressVerification({ strategy: 'email_code' })
            setPendingVerification(true)
        } catch (err: any) {
            console.error(JSON.stringify(err, null, 2))
            Alert.alert(
                'Sign Up Failed',
                err.errors?.[0]?.message || 'An error occurred during sign up'
            )
        } finally {
            setIsLoading(false)
        }
    }

    // Handle submission of verification form
    const onVerifyPress = async () => {
        if (!isLoaded) return

        if (!code) {
            Alert.alert('Error', 'Please enter the verification code')
            return
        }

        setIsLoading(true)

        try {
            const signUpAttempt = await signUp.attemptEmailAddressVerification({
                code,
            })

            if (signUpAttempt.status === 'complete') {
                await setActive({ session: signUpAttempt.createdSessionId })
                router.replace('/')
            } else {
                console.error(JSON.stringify(signUpAttempt, null, 2))
                Alert.alert('Error', 'Verification failed. Please try again.')
            }
        } catch (err: any) {
            console.error(JSON.stringify(err, null, 2))
            Alert.alert(
                'Verification Failed',
                err.errors?.[0]?.message || 'Invalid verification code'
            )
        } finally {
            setIsLoading(false)
        }
    }

    if (pendingVerification) {
        return (
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <View style={styles.innerContainer}>
                        {/* Header Section */}
                        <View style={styles.header}>
                            <View style={styles.logoContainer}>
                                <LinearGradient
                                    colors={['#FF3131', '#FF6B6B']}
                                    style={styles.logo}
                                >
                                    <Ionicons name="mail-outline" size={32} color="#FFFFFF" />
                                </LinearGradient>
                            </View>
                            <Text style={styles.title}>Verify Your Email</Text>
                            <Text style={styles.subtitle}>
                                We&apos;ve sent a verification code to{'\n'}
                                <Text style={styles.emailHighlight}>{emailAddress}</Text>
                            </Text>
                        </View>

                        {/* Verification Form */}
                        <View style={styles.formContainer}>
                            <View style={styles.inputContainer}>
                                <Ionicons name="key-outline" size={20} color="#666" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.textInput}
                                    value={code}
                                    placeholder="Enter verification code"
                                    placeholderTextColor="#999"
                                    onChangeText={setCode}
                                    keyboardType="number-pad"
                                    autoCapitalize="none"
                                    autoComplete="one-time-code"
                                />
                            </View>

                            <Text style={styles.verificationHint}>
                                Check your email for the 6-digit code
                            </Text>

                            <TouchableOpacity
                                style={[
                                    styles.verifyButton,
                                    isLoading && styles.verifyButtonDisabled
                                ]}
                                onPress={onVerifyPress}
                                disabled={isLoading}
                            >
                                <LinearGradient
                                    colors={['#FF3131', '#FF6B6B']}
                                    style={styles.buttonGradient}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                >
                                    {isLoading ? (
                                        <Ionicons name="refresh" size={20} color="#FFFFFF" />
                                    ) : (
                                        <Ionicons name="checkmark-circle-outline" size={20} color="#FFFFFF" />
                                    )}
                                    <Text style={styles.verifyButtonText}>
                                        {isLoading ? 'Verifying...' : 'Verify Email'}
                                    </Text>
                                </LinearGradient>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.resendCode}
                                onPress={onSignUpPress}
                                disabled={isLoading}
                            >
                                <Text style={styles.resendCodeText}>
                                    Didn&apos;t receive code?{' '}
                                    <Text style={styles.resendCodeLink}>Resend</Text>
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* Back to Sign Up */}
                        <View style={styles.footer}>
                            <TouchableOpacity
                                onPress={() => setPendingVerification(false)}
                                disabled={isLoading}
                            >
                                <Text style={styles.backLink}>
                                    ← Back to sign up
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
        )
    }

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollViewContent}
                showsVerticalScrollIndicator={false}
            >
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <View style={styles.innerContainer}>
                        {/* Header Section */}
                        <View style={styles.header}>
                            <View style={styles.logoContainer}>
                                <LinearGradient
                                    colors={['#FF3131', '#FF6B6B']}
                                    style={styles.logo}
                                >
                                    <Ionicons name="person-add-outline" size={32} color="#FFFFFF" />
                                </LinearGradient>
                            </View>
                            <Text style={styles.title}>Create Account</Text>
                            <Text style={styles.subtitle}>
                                Join us and start your journey today
                            </Text>
                        </View>

                        {/* Form Section */}
                        <View style={styles.formContainer}>
                            {/* Email Input */}
                            <View style={styles.inputContainer}>
                                <Ionicons name="mail-outline" size={20} color="#666" style={styles.inputIcon} />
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

                            {/* Password Input */}
                            <View style={styles.inputContainer}>
                                <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.textInput}
                                    value={password}
                                    placeholder="Create password"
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

                            {/* Confirm Password Input */}
                            <View style={styles.inputContainer}>
                                <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.textInput}
                                    value={confirmPassword}
                                    placeholder="Confirm password"
                                    placeholderTextColor="#999"
                                    secureTextEntry={!showConfirmPassword}
                                    onChangeText={setConfirmPassword}
                                />
                                <TouchableOpacity
                                    style={styles.eyeIcon}
                                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                                >
                                    <Ionicons
                                        name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                                        size={20}
                                        color="#666"
                                    />
                                </TouchableOpacity>
                            </View>

                            {/* Password Requirements */}
                            <View style={styles.requirementsContainer}>
                                <Text style={styles.requirementsTitle}>Password must:</Text>
                                <View style={styles.requirementItem}>
                                    <Ionicons
                                        name={password.length >= 8 ? "checkmark-circle" : "ellipse-outline"}
                                        size={16}
                                        color={password.length >= 8 ? '#4CAF50' : '#666'}
                                    />
                                    <Text style={[
                                        styles.requirementText,
                                        password.length >= 8 && styles.requirementMet
                                    ]}>
                                        Be at least 8 characters long
                                    </Text>
                                </View>
                                <View style={styles.requirementItem}>
                                    <Ionicons
                                        name={password === confirmPassword && password ? "checkmark-circle" : "ellipse-outline"}
                                        size={16}
                                        color={password === confirmPassword && password ? '#4CAF50' : '#666'}
                                    />
                                    <Text style={[
                                        styles.requirementText,
                                        password === confirmPassword && password && styles.requirementMet
                                    ]}>
                                        Passwords must match
                                    </Text>
                                </View>
                            </View>

                            {/* Sign Up Button */}
                            <TouchableOpacity
                                style={[
                                    styles.signUpButton,
                                    isLoading && styles.signUpButtonDisabled
                                ]}
                                onPress={onSignUpPress}
                                disabled={isLoading}
                            >
                                <LinearGradient
                                    colors={['#FF3131', '#FF6B6B']}
                                    style={styles.buttonGradient}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                >
                                    {isLoading ? (
                                        <Ionicons name="refresh" size={20} color="#FFFFFF" />
                                    ) : (
                                        <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
                                    )}
                                    <Text style={styles.signUpButtonText}>
                                        {isLoading ? 'Creating Account...' : 'Continue'}
                                    </Text>
                                </LinearGradient>
                            </TouchableOpacity>

                            {/* Divider */}
                            <View style={styles.divider}>
                                <View style={styles.dividerLine} />
                                <Text style={styles.dividerText}>or</Text>
                                <View style={styles.dividerLine} />
                            </View>

                            {/* Social Sign Up */}
                            <View style={styles.socialContainer}>
                                <TouchableOpacity style={styles.socialButton}>
                                    <Ionicons name="logo-google" size={20} color="#666" />
                                    <Text style={styles.socialButtonText}>Google</Text>
                                </TouchableOpacity>

                                <TouchableOpacity style={styles.socialButton}>
                                    <Ionicons name="logo-apple" size={20} color="#666" />
                                    <Text style={styles.socialButtonText}>Apple</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Sign In Link */}
                        <View style={styles.footer}>
                            <Text style={styles.footerText}>
                                Already have an account?{' '}
                            </Text>
                            <Link href="/sign-in" asChild>
                                <TouchableOpacity>
                                    <Text style={styles.signInLink}>Sign in</Text>
                                </TouchableOpacity>
                            </Link>
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </ScrollView>
        </KeyboardAvoidingView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1B1B1B',
    },
    scrollView: {
        flex: 1,
    },
    scrollViewContent: {
        flexGrow: 1,
    },
    innerContainer: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 60,
        paddingBottom: 40,
        justifyContent: 'space-between',
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
    },
    logoContainer: {
        marginBottom: 24,
    },
    logo: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#FF3131',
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
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 8,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: '#999',
        textAlign: 'center',
        lineHeight: 22,
    },
    emailHighlight: {
        color: '#FF3131',
        fontWeight: '600',
    },
    formContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2A2A2A',
        borderRadius: 16,
        marginBottom: 16,
        paddingHorizontal: 16,
        height: 56,
        borderWidth: 1,
        borderColor: '#333',
    },
    inputIcon: {
        marginRight: 12,
    },
    textInput: {
        flex: 1,
        color: '#FFFFFF',
        fontSize: 16,
        height: '100%',
    },
    eyeIcon: {
        padding: 4,
    },
    requirementsContainer: {
        backgroundColor: '#2A2A2A',
        borderRadius: 12,
        padding: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#333',
    },
    requirementsTitle: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
    },
    requirementItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    requirementText: {
        color: '#999',
        fontSize: 12,
        marginLeft: 8,
    },
    requirementMet: {
        color: '#4CAF50',
    },
    signUpButton: {
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 24,
        shadowColor: '#FF3131',
        shadowOffset: {
            width: 0,
            height: 8,
        },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    signUpButtonDisabled: {
        opacity: 0.7,
    },
    verifyButton: {
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 16,
        shadowColor: '#FF3131',
        shadowOffset: {
            width: 0,
            height: 8,
        },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    verifyButtonDisabled: {
        opacity: 0.7,
    },
    buttonGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        paddingHorizontal: 24,
    },
    signUpButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 8,
    },
    verifyButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 8,
    },
    verificationHint: {
        color: '#999',
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 24,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#333',
    },
    dividerText: {
        color: '#666',
        paddingHorizontal: 16,
        fontSize: 14,
    },
    socialContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
    },
    socialButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#2A2A2A',
        borderRadius: 16,
        paddingVertical: 14,
        borderWidth: 1,
        borderColor: '#333',
        gap: 8,
    },
    socialButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 20,
        borderTopWidth: 1,
        borderTopColor: '#333',
    },
    footerText: {
        color: '#999',
        fontSize: 14,
    },
    signInLink: {
        color: '#FF3131',
        fontSize: 14,
        fontWeight: 'bold',
    },
    backLink: {
        color: '#FF3131',
        fontSize: 14,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    resendCode: {
        alignItems: 'center',
    },
    resendCodeText: {
        color: '#999',
        fontSize: 14,
    },
    resendCodeLink: {
        color: '#FF3131',
        fontWeight: 'bold',
    },
})