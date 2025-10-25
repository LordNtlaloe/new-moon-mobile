// app/(tabs)/index.tsx
import { useUser } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import Loader from '@/components/ui/loader';
import { useGetCalls } from '@/hooks/use-get-call';
import { useUserRole } from '@/hooks/use-user-role';

export default function Index() {
    const { user } = useUser();
    const router = useRouter();
    const { userRole, isLoading: roleLoading } = useUserRole();
    const { upcomingCalls, endedCalls, isLoading: callsLoading } = useGetCalls();
    const [refreshing, setRefreshing] = React.useState(false);

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        // Simulate refresh - in real app, you'd refetch data
        setTimeout(() => setRefreshing(false), 2000);
    }, []);

    if (roleLoading || callsLoading) {
        return <Loader />;
    }

    const isAdmin = userRole === 'Admin';
    const isTrainer = userRole === 'Trainer';
    const canCreateSessions = isAdmin || isTrainer;

    const quickActions = [
        {
            title: 'Start Session',
            description: 'Begin instant video call',
            icon: 'videocam' as const,
            color: '#007AFF',
            route: '/sessions',
            enabled: canCreateSessions,
        },
        {
            title: 'Join Session',
            description: 'Enter session with code',
            icon: 'enter' as const,
            color: '#4CAF50',
            route: '/sessions',
            enabled: true,
        },
        {
            title: 'Log Weight',
            description: 'Track your progress',
            icon: 'barbell' as const,
            color: '#FF9500',
            route: '/weight-tracking',
            enabled: true,
        },
        {
            title: 'Meal Plans',
            description: 'View nutrition plans',
            icon: 'nutrition' as const,
            color: '#9C27B0',
            route: '/meal-plans',
            enabled: true,
        },
        ...(canCreateSessions ? [{
            title: 'Manage Users',
            description: 'User management',
            icon: 'people' as const,
            color: '#FF6B6B',
            route: '/users',
            enabled: true,
        }] : []),
    ];

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 18) return 'Good afternoon';
        return 'Good evening';
    };

    return (
        <ScrollView
            style={styles.container}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    colors={['#007AFF']}
                    tintColor="#007AFF"
                />
            }
        >
            {/* Header Section */}
            <View style={styles.header}>
                <View style={styles.userInfo}>
                    <View style={styles.avatar}>
                        <Ionicons name="person" size={24} color="#FFFFFF" />
                    </View>
                    <View style={styles.userText}>
                        <Text style={styles.greeting}>{getGreeting()},</Text>
                        <Text style={styles.name}>{user?.firstName || 'User'}</Text>
                    </View>
                </View>
                <View style={styles.roleBadge}>
                    <Ionicons name="shield-checkmark" size={16} color="#007AFF" />
                    <Text style={styles.roleText}>{userRole}</Text>
                </View>
            </View>

            {/* Stats Overview */}
            <View style={styles.statsSection}>
                <Text style={styles.sectionTitle}>Overview</Text>
                <View style={styles.statsGrid}>
                    <View style={styles.statCard}>
                        <View style={[styles.statIcon, { backgroundColor: 'rgba(0, 122, 255, 0.1)' }]}>
                            <Ionicons name="videocam" size={20} color="#007AFF" />
                        </View>
                        <Text style={styles.statNumber}>{upcomingCalls.length}</Text>
                        <Text style={styles.statLabel}>Upcoming Sessions</Text>
                    </View>

                    <View style={styles.statCard}>
                        <View style={[styles.statIcon, { backgroundColor: 'rgba(76, 175, 80, 0.1)' }]}>
                            <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                        </View>
                        <Text style={styles.statNumber}>{endedCalls.length}</Text>
                        <Text style={styles.statLabel}>Completed Sessions</Text>
                    </View>

                    <View style={styles.statCard}>
                        <View style={[styles.statIcon, { backgroundColor: 'rgba(255, 149, 0, 0.1)' }]}>
                            <Ionicons name="barbell" size={20} color="#FF9500" />
                        </View>
                        <Text style={styles.statNumber}>-2.5</Text>
                        <Text style={styles.statLabel}>kg Progress</Text>
                    </View>

                    <View style={styles.statCard}>
                        <View style={[styles.statIcon, { backgroundColor: 'rgba(156, 39, 176, 0.1)' }]}>
                            <Ionicons name="nutrition" size={20} color="#9C27B0" />
                        </View>
                        <Text style={styles.statNumber}>3</Text>
                        <Text style={styles.statLabel}>Active Plans</Text>
                    </View>
                </View>
            </View>

            {/* Quick Actions */}
            <View style={styles.actionsSection}>
                <Text style={styles.sectionTitle}>Quick Actions</Text>
                <View style={styles.actionsGrid}>
                    {quickActions.map((action, index) => (
                        <TouchableOpacity
                            key={index}
                            style={[
                                styles.actionCard,
                                !action.enabled && styles.actionCardDisabled
                            ]}
                            onPress={() => action.enabled && router.push(action.route as any)}
                            disabled={!action.enabled}
                        >
                            <View style={[styles.actionIcon, { backgroundColor: action.color + '20' }]}>
                                <Ionicons name={action.icon} size={24} color={action.color} />
                            </View>
                            <Text style={styles.actionTitle}>{action.title}</Text>
                            <Text style={styles.actionDescription}>{action.description}</Text>
                            {!action.enabled && (
                                <View style={styles.lockBadge}>
                                    <Ionicons name="lock-closed" size={12} color="#666" />
                                </View>
                            )}
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Recent Activity */}
            <View style={styles.activitySection}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Recent Activity</Text>
                    <TouchableOpacity onPress={() => router.push('/sessions/previous')}>
                        <Text style={styles.seeAllText}>See All</Text>
                    </TouchableOpacity>
                </View>

                {endedCalls.length > 0 ? (
                    <View style={styles.activityList}>
                        {endedCalls.slice(0, 3).map((call, index) => (
                            <View key={call.id} style={styles.activityItem}>
                                <View style={styles.activityIcon}>
                                    <Ionicons
                                        name="videocam"
                                        size={16}
                                        color={index === 0 ? '#4CAF50' : '#666'}
                                    />
                                </View>
                                <View style={styles.activityContent}>
                                    <Text style={styles.activityTitle} numberOfLines={1}>
                                        {call.state?.custom?.description || 'Session'}
                                    </Text>
                                    <Text style={styles.activityTime}>
                                        {call.state.endedAt
                                            ? new Date(call.state.endedAt).toLocaleDateString()
                                            : 'Completed'
                                        }
                                    </Text>
                                </View>
                                <Ionicons name="chevron-forward" size={16} color="#666" />
                            </View>
                        ))}
                    </View>
                ) : (
                    <View style={styles.emptyState}>
                        <Ionicons name="time-outline" size={48} color="#666" />
                        <Text style={styles.emptyText}>No recent activity</Text>
                        <Text style={styles.emptySubtext}>
                            Your completed sessions will appear here
                        </Text>
                    </View>
                )}
            </View>

            {/* Upcoming Sessions */}
            {upcomingCalls.length > 0 && (
                <View style={styles.upcomingSection}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Upcoming Sessions</Text>
                        <TouchableOpacity onPress={() => router.push('/sessions/upcoming')}>
                            <Text style={styles.seeAllText}>See All</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.upcomingList}>
                        {upcomingCalls.slice(0, 2).map((call) => (
                            <TouchableOpacity
                                key={call.id}
                                style={styles.upcomingItem}
                                onPress={() => router.push(`/sessions/${call.id}`)}
                            >
                                <View style={styles.upcomingIcon}>
                                    <Ionicons name="calendar" size={20} color="#007AFF" />
                                </View>
                                <View style={styles.upcomingContent}>
                                    <Text style={styles.upcomingTitle} numberOfLines={1}>
                                        {call.state?.custom?.description || 'Upcoming Session'}
                                    </Text>
                                    <Text style={styles.upcomingTime}>
                                        {call.state.startsAt
                                            ? new Date(call.state.startsAt).toLocaleString()
                                            : 'Scheduled session'
                                        }
                                    </Text>
                                </View>
                                <View style={styles.joinBadge}>
                                    <Text style={styles.joinText}>Join</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1C1C1E',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingTop: 10,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#333333',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    userText: {
        flex: 1,
    },
    greeting: {
        color: '#CCCCCC',
        fontSize: 14,
        marginBottom: 2,
    },
    name: {
        color: '#FFFFFF',
        fontSize: 24,
        fontWeight: 'bold',
    },
    roleBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 122, 255, 0.1)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        gap: 4,
    },
    roleText: {
        color: '#007AFF',
        fontSize: 12,
        fontWeight: '600',
    },
    statsSection: {
        padding: 20,
        paddingTop: 0,
    },
    sectionTitle: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    statCard: {
        backgroundColor: '#2C2C2E',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        flex: 1,
        minWidth: '45%',
        marginBottom: 8,
    },
    statIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    statNumber: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    statLabel: {
        color: '#CCCCCC',
        fontSize: 12,
        textAlign: 'center',
    },
    actionsSection: {
        padding: 20,
        paddingTop: 0,
    },
    actionsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    actionCard: {
        backgroundColor: '#2C2C2E',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        flex: 1,
        minWidth: '45%',
        marginBottom: 8,
        position: 'relative',
    },
    actionCardDisabled: {
        opacity: 0.6,
    },
    actionIcon: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    actionTitle: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 4,
        textAlign: 'center',
    },
    actionDescription: {
        color: '#CCCCCC',
        fontSize: 11,
        textAlign: 'center',
        lineHeight: 14,
    },
    lockBadge: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: '#333333',
        borderRadius: 10,
        padding: 4,
    },
    activitySection: {
        padding: 20,
        paddingTop: 0,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    seeAllText: {
        color: '#007AFF',
        fontSize: 14,
        fontWeight: '600',
    },
    activityList: {
        backgroundColor: '#2C2C2E',
        borderRadius: 12,
        overflow: 'hidden',
    },
    activityItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#333333',
    },
    activityIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#333333',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    activityContent: {
        flex: 1,
    },
    activityTitle: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 2,
    },
    activityTime: {
        color: '#CCCCCC',
        fontSize: 12,
    },
    emptyState: {
        backgroundColor: '#2C2C2E',
        borderRadius: 12,
        padding: 40,
        alignItems: 'center',
    },
    emptyText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
        marginTop: 12,
        marginBottom: 4,
    },
    emptySubtext: {
        color: '#666666',
        fontSize: 14,
        textAlign: 'center',
    },
    upcomingSection: {
        padding: 20,
        paddingTop: 0,
    },
    upcomingList: {
        backgroundColor: '#2C2C2E',
        borderRadius: 12,
        overflow: 'hidden',
    },
    upcomingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#333333',
    },
    upcomingIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0, 122, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    upcomingContent: {
        flex: 1,
    },
    upcomingTitle: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 2,
    },
    upcomingTime: {
        color: '#CCCCCC',
        fontSize: 12,
    },
    joinBadge: {
        backgroundColor: '#007AFF',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    joinText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '600',
    },
});