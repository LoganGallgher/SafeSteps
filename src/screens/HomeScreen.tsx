/**
 * Home Screen / Dashboard
 * Main screen showing user progress, points, badges, and quick actions
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    ScrollView,
    Text,
    StyleSheet,
    SafeAreaView,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';

import type { HomeScreenProps } from '../navigation/NavigationTypes';
import {
    getUserStats,
    getPreparednessLevel,
    getNextBadge,
    getRecentActivities,
    formatDate,
    UserStats,
    Badge,
    Activity,
} from './HomeScreenHelpers';
import {
    ProgressCircle,
    StatsCard,
    BadgeCard,
    ActivityItem,
    QuickActionButton,
    SectionHeader,
} from './HomeScreenComponents';

const HomeScreen: React.FC<HomeScreenProps> = () => {
    const navigation = useNavigation<any>();
    // State management
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [userName, setUserName] = useState('User');
    const [stats, setStats] = useState<UserStats>({
        totalPoints: 0,
        preparednessLevel: 0,
        badgesCount: 0,
        tasksCompleted: 0,
        lastLoginDate: new Date().toISOString(),
    });
    const [nextBadge, setNextBadge] = useState<Badge | null>(null);
    const [recentActivities, setRecentActivities] = useState<Activity[]>([]);

    /**
     * Load all data from database
     */
    const loadData = useCallback(async () => {
        try {
            setLoading(true);

            // Check for newly unlocked badges first
            try {
                const { checkAndUnlockBadges } = await import('../helpers/BadgeHelpers');
                await checkAndUnlockBadges('default_user');
            } catch (error) {
                console.error('[HomeScreen] Error checking badges:', error);
            }

            // Fetch user stats
            const userStats = await getUserStats();
            setStats(userStats);

            // Fetch preparedness level
            const preparednessLevel = await getPreparednessLevel();
            setStats((prev) => ({
                ...prev,
                preparednessLevel,
            }));

            // Fetch next badge
            const badge = await getNextBadge();
            setNextBadge(badge);

            // Fetch recent activities
            const activities = await getRecentActivities();
            setRecentActivities(activities);

            // Fetch user name from database
            const { getUserProfile } = await import('../helpers/ProfileHelpers');
            const profile = await getUserProfile('default_user');
            if (profile) {
                setUserName(profile.username || 'User');
            }
        } catch (error) {
            console.error('[HomeScreen] Error loading data:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Handle refresh
     */
    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    }, [loadData]);

    /**
     * Load data on component focus
     */
    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [loadData])
    );

    /**
     * Get preparedness color based on level
     */
    const getPreparednessColor = (level: number): string => {
        if (level < 33) return '#FF3B30'; // Red
        if (level < 67) return '#f59e0b'; // Yellow
        return '#34C759'; // Green
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#06b6d4" />
                    <Text style={styles.loadingText}>Loading your dashboard...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#06b6d4"
                    />
                }
            >
                {/* Header Section */}
                <View style={styles.headerSection}>
                    <View>
                        <Text style={styles.greetingText}>Hello, {userName}! 👋</Text>
                        <Text style={styles.dateText}>
                            {new Date().toLocaleDateString('en-US', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                                timeZone: 'Asia/Singapore',
                            })}
                        </Text>
                    </View>
                    <View style={styles.headerIcon}>
                        <MaterialIcons name="notifications-none" size={24} color="#06b6d4" />
                    </View>
                </View>

                {/* Preparedness Progress Section */}
                <View style={styles.section}>
                    <ProgressCircle
                        progress={stats.preparednessLevel}
                        size={180}
                        title="Preparedness Level"
                    />
                    <Text style={styles.progressDescription}>
                        You're {stats.preparednessLevel}% prepared. Keep completing tasks to improve!
                    </Text>
                </View>

                {/* Points Display Section */}
                <View style={styles.pointsSection}>
                    <View style={styles.pointsCard}>
                        <MaterialIcons name="star" size={32} color="#f59e0b" />
                        <Text style={styles.pointsLabel}>Total Points</Text>
                        <Text style={styles.pointsValue}>{stats.totalPoints}</Text>
                    </View>
                    <View style={styles.statsRow}>
                        <StatsCard
                            icon="check-circle"
                            title="Tasks Done"
                            value={stats.tasksCompleted}
                            color="#34C759"
                        />
                        <StatsCard
                            icon="diamond"
                            title="Badges"
                            value={stats.badgesCount}
                            color="#f59e0b"
                        />
                    </View>
                </View>

                {/* Next Badge Section */}
                <SectionHeader title="Next Achievement" icon="emoji-events" />
                <View style={styles.sectionContent}>
                    <BadgeCard
                        badge={nextBadge}
                        onPress={() => {
                            if (nextBadge) {
                                navigation.navigate('ProfileTab' as never);
                            }
                        }}
                    />
                </View>

                {/* Recent Activity Section */}
                {recentActivities.length > 0 && (
                    <>
                        <SectionHeader title="Recent Activity" icon="history" />
                        <View style={styles.sectionContent}>
                            {recentActivities.map((activity, index) => (
                                <ActivityItem
                                    key={activity.id || index}
                                    taskTitle={activity.taskTitle}
                                    pointsEarned={activity.pointsEarned}
                                    completedDate={formatDate(activity.completedDate)}
                                    icon={activity.icon}
                                />
                            ))}
                        </View>
                    </>
                )}

                {/* Quick Actions Section */}
                <SectionHeader title="Quick Actions" />
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.quickActionsContainer}
                >
                    <QuickActionButton
                        icon="add-circle"
                        label="Start Task"
                        color="#06b6d4"
                        onPress={() => {
                            navigation.navigate('TasksTab' as never);
                        }}
                    />
                    <QuickActionButton
                        icon="location-on"
                        label="Resources"
                        color="#3b82f6"
                        onPress={() => {
                            navigation.navigate('MapTab' as never);
                        }}
                    />
                    <QuickActionButton
                        icon="chat"
                        label="Forum"
                        color="#f59e0b"
                        onPress={() => {
                            navigation.navigate('ForumTab' as never);
                        }}
                    />
                    <QuickActionButton
                        icon="book"
                        label="Guides"
                        color="#34C759"
                        onPress={() => {
                            (navigation as any).navigate('HomeTab', {
                                screen: 'Guides',
                            });
                        }}
                    />
                    <QuickActionButton
                        icon="notifications"
                        label="Alerts"
                        color="#FF3B30"
                        onPress={() => {
                            (navigation as any).navigate('HomeTab', {
                                screen: 'Alerts',
                            });
                        }}
                    />
                </ScrollView>

                {/* Emergency Kit CTA */}
                <View style={styles.emergencyKitCTA}>
                    <View style={styles.emergencyKitContent}>
                        <MaterialIcons name="backpack" size={24} color="#ef4444" />
                        <View style={styles.emergencyKitText}>
                            <Text style={styles.emergencyKitTitle}>Emergency Kit</Text>
                            <Text style={styles.emergencyKitSubtitle}>
                                Build your survival kit
                            </Text>
                        </View>
                    </View>
                    <MaterialIcons
                        name="chevron-right"
                        size={24}
                        color="#ef4444"
                        onPress={() => {
                            (navigation as any).navigate('TasksTab', {
                                screen: 'EmergencyKit',
                            });
                        }}
                    />
                </View>

                {/* Motivation Card */}
                <View style={styles.motivationCard}>
                    <Text style={styles.motivationTitle}>💡 Pro Tip</Text>
                    <Text style={styles.motivationText}>
                        Complete tasks in all categories (flood, earthquake, hurricane, fire) to unlock the "Expert Responder" badge!
                    </Text>
                </View>

                {/* Bottom Spacing */}
                <View style={styles.bottomSpacing} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f172a',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 14,
        color: '#94a3b8',
    },
    headerSection: {
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: '#1e293b',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    greetingText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    dateText: {
        fontSize: 12,
        color: '#94a3b8',
    },
    headerIcon: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#334155',
        borderRadius: 20,
    },
    section: {
        paddingVertical: 24,
        paddingHorizontal: 20,
        alignItems: 'center',
    },
    progressDescription: {
        marginTop: 16,
        fontSize: 13,
        color: '#cbd5e1',
        textAlign: 'center',
    },
    pointsSection: {
        paddingHorizontal: 20,
        marginBottom: 24,
        gap: 12,
    },
    pointsCard: {
        backgroundColor: '#1e293b',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        borderTopWidth: 3,
        borderTopColor: '#f59e0b',
    },
    pointsLabel: {
        fontSize: 13,
        color: '#94a3b8',
        marginTop: 8,
    },
    pointsValue: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#f59e0b',
        marginTop: 4,
    },
    statsRow: {
        flexDirection: 'row',
        gap: 12,
    },
    sectionContent: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    quickActionsContainer: {
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    emergencyKitCTA: {
        marginHorizontal: 20,
        marginBottom: 24,
        paddingHorizontal: 16,
        paddingVertical: 14,
        backgroundColor: '#1e293b',
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#ef4444',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    emergencyKitContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
    },
    emergencyKitText: {
        flex: 1,
    },
    emergencyKitTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
    },
    emergencyKitSubtitle: {
        fontSize: 12,
        color: '#94a3b8',
        marginTop: 2,
    },
    motivationCard: {
        marginHorizontal: 20,
        marginBottom: 24,
        padding: 16,
        backgroundColor: '#1e293b',
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#06b6d4',
    },
    motivationTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 6,
    },
    motivationText: {
        fontSize: 13,
        color: '#cbd5e1',
        lineHeight: 18,
    },
    bottomSpacing: {
        height: 20,
    },
});

export default HomeScreen;
