// app/(tabs)/users/_layout.tsx
import RoleBasedAccess from '@/components/auth/role-based-access';
import { useUserRole } from '@/hooks/use-user-role';
import { Stack } from 'expo-router';

export default function UsersLayout() {
    const { userRole } = useUserRole();
    const allowedRoles = ['Admin', 'Trainer'];

    return (
        <RoleBasedAccess allowedRoles={allowedRoles} userRole={userRole}>
            <Stack>
                <Stack.Screen
                    name="index"
                    options={{
                        title: 'Users',
                        headerStyle: { backgroundColor: '#1C1C1E' },
                        headerTintColor: '#FFFFFF',
                    }}
                />
                <Stack.Screen
                    name="create"
                    options={{
                        title: 'Create User',
                        headerStyle: { backgroundColor: '#1C1C1E' },
                        headerTintColor: '#FFFFFF',
                        presentation: 'modal'
                    }}
                />
                <Stack.Screen
                    name="[id]"
                    options={{
                        title: 'User Details',
                        headerStyle: { backgroundColor: '#1C1C1E' },
                        headerTintColor: '#FFFFFF',
                    }}
                />
            </Stack>
        </RoleBasedAccess>
    );
}