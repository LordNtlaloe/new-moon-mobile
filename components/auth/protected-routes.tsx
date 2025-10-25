// app/components/ui/ProtectedRoute.tsx
import { useAuth } from '@clerk/clerk-expo';
import { Redirect } from 'expo-router';
import React from 'react';
import Loader from '../ui/loader';

interface ProtectedRouteProps {
    children: React.ReactNode;
    requiredRole?: string;
}

export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
    const { isSignedIn, isLoaded } = useAuth();

    if (!isLoaded) {
        return <Loader />;
    }

    if (!isSignedIn) {
        return <Redirect href="/(auth)/sign-in" />;
    }

    // If a specific role is required, you can add additional checks here
    // using the useUserRole hook

    return <>{children}</>;
}