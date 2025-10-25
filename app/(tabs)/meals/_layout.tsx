// app/(tabs)/meal-plans/_layout.tsx
import { Stack } from 'expo-router';

export default function MealPlansLayout() {
    return (
        <Stack>
            <Stack.Screen
                name="index"
                options={{
                    title: 'Meal Plans',
                    headerStyle: { backgroundColor: '#1C1C1E' },
                    headerTintColor: '#FFFFFF',
                }}
            />
            <Stack.Screen
                name="create"
                options={{
                    title: 'Create Meal Plan',
                    headerStyle: { backgroundColor: '#1C1C1E' },
                    headerTintColor: '#FFFFFF',
                    presentation: 'modal'
                }}
            />
            <Stack.Screen
                name="[id]"
                options={{
                    title: 'Meal Plan Details',
                    headerStyle: { backgroundColor: '#1C1C1E' },
                    headerTintColor: '#FFFFFF',
                }}
            />
        </Stack>
    );
}