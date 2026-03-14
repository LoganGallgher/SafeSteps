/**
 * User Profile Screen
 * Display user stats, badges, and profile actions
 */

import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import type { ProfileScreenProps } from '../navigation/NavigationTypes';
import { getUserStats } from '../helpers/ProfileHelpers';
import { getAllBadges } from '../helpers/BadgeHelpers';
import { BadgeDefinition } from '../types/badges';

const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
    const [loading, setLoading] = useState(true);
    const [userStats, setUserStats] = useState<any>(null);
    const [badges, setBadges] = useState<BadgeDefinition[]>([]);
    const [selectedBadge, setSelectedBadge] = useState<BadgeDefinition | null>(null);
    const [showBadgeModal, setShowBadgeModal] = useState(false);

    const loadData = useCallback(async () => {
        try {
            setLoading(true);

            // Check for newly unlocked badges first
            try {
                const { checkAndUnlockBadges } = await import('../helpers/BadgeHelpers');
                await checkAndUnlockBadges('default_user');
            } catch (error) {
                console.error('[ProfileScreen] Error checking badges:', error);
            }

            const stats = await getUserStats('default_user');
            setUserStats(stats);

            const allBadges = await getAllBadges('default_user');
            setBadges(allBadges);
        } catch (error) {
            console.error('[ProfileScreen] Error loading data:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [loadData])
    );

    const earnedBadges = badges.filter((b) => b.unlockedAt);
    const lockedBadges = badges.filter((b) => !b.unlockedAt);

    const renderBadgeItem = ({ item }: { item: BadgeDefinition }) => (
        <TouchableOpacity
            style={[
                styles.badgeItem,
                !item.unlockedAt && styles.badgeItemLocked,
            ]}
            onPress={() => {
                setSelectedBadge(item);
                setShowBadgeModal(true);
            }}
        >
            <View
                style={[
                    styles.badgeIcon,
                    item.unlockedAt && { backgroundColor: '#06b6d4' },
                    !item.unlockedAt && { backgroundColor: '#334155' },
                ]}
            >
                <MaterialIcons
                    name={item.icon as any}
                    size={32}
                    color={item.unlockedAt ? '#fff' : '#999'}
                />
            </View>
            <Text style={styles.badgeName} numberOfLines={2}>
                {item.name}
            </Text>
            {!item.unlockedAt && (
                <Text style={styles.badgeCondition} numberOfLines={2}>
                    {item.unlockCondition}
                </Text>
            )}
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="large" color="#06b6d4" />
            </View>
        );
    }

    return (
        <>
            <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
                {/* Profile Header */}
                <View style={styles.header}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {userStats?.username?.charAt(0).toUpperCase() || 'U'}
                        </Text>
                    </View>
                    <View style={styles.headerInfo}>
                        <Text style={styles.username}>{userStats?.username || 'User'}</Text>
                        <Text style={styles.email}>{userStats?.email || 'No email'}</Text>
                        <Text style={styles.memberSince}>
                            Member since {new Date(userStats?.created_at).toLocaleDateString('en-US', { timeZone: 'Asia/Singapore' })}
                        </Text>
                    </View>
                </View>

                {/* Statistics Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Statistics</Text>

                    <View style={styles.statsGrid}>
                        <View style={styles.statCard}>
                            <MaterialIcons name="star" size={24} color="#FFD700" />
                            <Text style={styles.statValue}>{userStats?.total_points || 0}</Text>
                            <Text style={styles.statLabel}>Total Points</Text>
                        </View>

                        <View style={styles.statCard}>
                            <MaterialIcons name="trending-up" size={24} color="#34C759" />
                            <Text style={styles.statValue}>
                                {Math.round(userStats?.preparedness_level || 0)}%
                            </Text>
                            <Text style={styles.statLabel}>Preparedness</Text>
                        </View>

                        <View style={styles.statCard}>
                            <MaterialIcons name="check-circle" size={24} color="#06b6d4" />
                            <Text style={styles.statValue}>
                                {userStats?.tasksCompleted || 0}/{userStats?.totalTasks || 0}
                            </Text>
                            <Text style={styles.statLabel}>Tasks Done</Text>
                        </View>

                        <View style={styles.statCard}>
                            <MaterialIcons name="emoji-events" size={24} color="#FF9500" />
                            <Text style={styles.statValue}>
                                {earnedBadges.length}/{badges.length}
                            </Text>
                            <Text style={styles.statLabel}>Badges</Text>
                        </View>
                    </View>
                </View>

                {/* Badges Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Badges</Text>
                        <Text style={styles.badgeCount}>{earnedBadges.length} earned</Text>
                    </View>

                    {earnedBadges.length > 0 && (
                        <>
                            <Text style={styles.subsectionTitle}>Earned Badges</Text>
                            <FlatList
                                data={earnedBadges}
                                renderItem={renderBadgeItem}
                                keyExtractor={(item) => item.id}
                                numColumns={3}
                                scrollEnabled={false}
                                columnWrapperStyle={styles.badgeRow}
                            />
                        </>
                    )}

                    {lockedBadges.length > 0 && (
                        <>
                            <Text style={[styles.subsectionTitle, { marginTop: 20 }]}>
                                Locked Badges
                            </Text>
                            <FlatList
                                data={lockedBadges}
                                renderItem={renderBadgeItem}
                                keyExtractor={(item) => item.id}
                                numColumns={3}
                                scrollEnabled={false}
                                columnWrapperStyle={styles.badgeRow}
                            />
                        </>
                    )}
                </View>

                {/* Profile Actions */}
                <View style={styles.section}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => navigation.navigate('EditProfile')}
                    >
                        <MaterialIcons name="edit" size={20} color="#06b6d4" />
                        <Text style={styles.actionButtonText}>Edit Profile</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => navigation.navigate('Settings')}
                    >
                        <MaterialIcons name="settings" size={20} color="#06b6d4" />
                        <Text style={styles.actionButtonText}>Settings</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => {
                            Alert.alert('Export Data', 'Feature coming soon', [{ text: 'OK' }]);
                        }}
                    >
                        <MaterialIcons name="download" size={20} color="#06b6d4" />
                        <Text style={styles.actionButtonText}>Export Data</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionButton, styles.dangerButton]}
                        onPress={() => {
                            Alert.alert('Logout', 'Are you sure you want to logout?', [
                                { text: 'Cancel', style: 'cancel' },
                                { text: 'Logout', style: 'destructive', onPress: () => { } },
                            ]);
                        }}
                    >
                        <MaterialIcons name="logout" size={20} color="#FF3B30" />
                        <Text style={[styles.actionButtonText, { color: '#FF3B30' }]}>
                            Logout
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            {/* Badge Details Modal */}
            <Modal
                visible={showBadgeModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowBadgeModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <TouchableOpacity onPress={() => setShowBadgeModal(false)}>
                                <MaterialIcons name="close" size={28} color="#06b6d4" />
                            </TouchableOpacity>
                            <Text style={styles.modalHeaderTitle}>Badge Details</Text>
                            <View style={{ width: 28 }} />
                        </View>

                        {selectedBadge && (
                            <ScrollView style={styles.modalScrollContent}>
                                <View style={styles.badgeDetailCard}>
                                    <View
                                        style={[
                                            styles.badgeDetailIcon,
                                            { backgroundColor: `${selectedBadge.icon ? '#06b6d4' : '#334155'}20` },
                                        ]}
                                    >
                                        <MaterialIcons
                                            name={selectedBadge.icon as any}
                                            size={64}
                                            color={selectedBadge.unlockedAt ? '#06b6d4' : '#94a3b8'}
                                        />
                                    </View>

                                    <Text style={styles.badgeDetailName}>{selectedBadge.name}</Text>
                                    <Text style={styles.badgeDetailDescription}>
                                        {selectedBadge.description}
                                    </Text>

                                    <View style={styles.badgeDetailInfoBox}>
                                        <Text style={styles.badgeDetailInfoLabel}>How to Unlock:</Text>
                                        <Text style={styles.badgeDetailInfoText}>
                                            {selectedBadge.unlockCondition}
                                        </Text>
                                    </View>

                                    {selectedBadge.unlockedAt && (
                                        <View style={styles.unlockedBadge}>
                                            <MaterialIcons name="check-circle" size={24} color="#34C759" />
                                            <Text style={styles.unlockedText}>Unlocked</Text>
                                        </View>
                                    )}

                                    {!selectedBadge.unlockedAt && (
                                        <View style={styles.lockedBadge}>
                                            <MaterialIcons name="lock" size={24} color="#94a3b8" />
                                            <Text style={styles.lockedText}>Locked</Text>
                                        </View>
                                    )}
                                </View>
                            </ScrollView>
                        )}
                    </View>
                </View>
            </Modal>
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f172a',
    },
    scrollContent: {
        paddingBottom: 32,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#334155',
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#1e293b',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 24,
        fontWeight: '700',
        color: '#06b6d4',
    },
    headerInfo: {
        flex: 1,
        marginLeft: 16,
    },
    username: {
        fontSize: 18,
        fontWeight: '700',
        color: '#fff',
        marginBottom: 4,
    },
    email: {
        fontSize: 14,
        color: '#94a3b8',
        marginBottom: 4,
    },
    memberSince: {
        fontSize: 12,
        color: '#64748b',
    },
    section: {
        paddingHorizontal: 16,
        marginTop: 20,
        marginBottom: 16,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
    },
    badgeCount: {
        fontSize: 12,
        color: '#94a3b8',
        backgroundColor: '#1e293b',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    statsGrid: {
        flexDirection: 'row',
        gap: 8,
    },
    statCard: {
        flex: 1,
        backgroundColor: '#1e293b',
        borderRadius: 12,
        padding: 12,
        alignItems: 'center',
    },
    statValue: {
        fontSize: 18,
        fontWeight: '700',
        color: '#06b6d4',
        marginVertical: 4,
    },
    statLabel: {
        fontSize: 11,
        color: '#94a3b8',
        textAlign: 'center',
    },
    subsectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#cbd5e1',
        marginBottom: 12,
    },
    badgeRow: {
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    badgeItem: {
        width: '31%',
        aspectRatio: 1,
        backgroundColor: '#1e293b',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 8,
    },
    badgeItemLocked: {
        opacity: 0.6,
    },
    badgeIcon: {
        width: 50,
        height: 50,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    badgeName: {
        fontSize: 12,
        fontWeight: '600',
        color: '#fff',
        textAlign: 'center',
    },
    badgeCondition: {
        fontSize: 10,
        color: '#94a3b8',
        textAlign: 'center',
        marginTop: 4,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        backgroundColor: '#1e293b',
        borderRadius: 8,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#334155',
    },
    dangerButton: {
        borderColor: '#FF3B30',
    },
    actionButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#06b6d4',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#0f172a',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#1e293b',
    },
    modalHeaderTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
    },
    modalScrollContent: {
        padding: 16,
    },
    badgeDetailCard: {
        backgroundColor: '#1e293b',
        borderRadius: 12,
        padding: 20,
        alignItems: 'center',
    },
    badgeDetailIcon: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    badgeDetailName: {
        fontSize: 20,
        fontWeight: '700',
        color: '#fff',
        marginBottom: 8,
        textAlign: 'center',
    },
    badgeDetailDescription: {
        fontSize: 14,
        color: '#cbd5e1',
        marginBottom: 16,
        textAlign: 'center',
    },
    badgeDetailInfoBox: {
        backgroundColor: '#0f172a',
        borderRadius: 8,
        padding: 12,
        marginBottom: 16,
        width: '100%',
    },
    badgeDetailInfoLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: '#06b6d4',
        marginBottom: 6,
    },
    badgeDetailInfoText: {
        fontSize: 12,
        color: '#cbd5e1',
        lineHeight: 18,
    },
    unlockedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 8,
        paddingHorizontal: 16,
        backgroundColor: '#34C7591f',
        borderRadius: 8,
        width: '100%',
        justifyContent: 'center',
    },
    unlockedText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#34C759',
    },
    lockedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 8,
        paddingHorizontal: 16,
        backgroundColor: '#64748b1f',
        borderRadius: 8,
        width: '100%',
        justifyContent: 'center',
    },
    lockedText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#94a3b8',
    },
});

export default ProfileScreen;
