// components/auth/sign-out-button.tsx
import { useAuth } from '@clerk/clerk-expo'
import { useRouter } from 'expo-router'
import React from 'react'
import { Alert, TouchableOpacity } from 'react-native'

interface SignOutButtonProps {
    children: React.ReactNode
}

export function SignOutButton({ children }: SignOutButtonProps) {
    const { signOut } = useAuth()
    const router = useRouter()

    const handleSignOut = () => {
        Alert.alert(
            'Sign Out',
            'Are you sure you want to sign out?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Sign Out',
                    style: 'destructive',
                    onPress: async () => {
                        await signOut()
                        router.replace('/(auth)/sign-in')
                    },
                },
            ]
        )
    }

    return (
        <TouchableOpacity onPress={handleSignOut} activeOpacity={0.8}>
            {children}
        </TouchableOpacity>
    )
}
