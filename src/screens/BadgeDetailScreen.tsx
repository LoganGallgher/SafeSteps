/**
 * Badge Detail Screen
 * View badge details and unlock conditions
 */

import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    ScrollView,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import type { ProfileStackScreenProps } from '../navigation/NavigationTypes';

type BadgeDetailScreenProps = ProfileStackScreenProps<'BadgeDetail'>;

const BadgeDetailScreen: React.FC<BadgeDetailScreenProps> = ({
    route,
    navigation,
}) => {
    const { badgeId } = route.params;

    const badge = {
        id: badgeId,
        name: 'Flood Master',
        description: 'Master the art of flood preparedness',
        icon: 'water-drop',
        unlocked: true,
        unlockedDate: 'January 15, 2024',
        points: 100,
        rarity: 'Rare',
        progress: 100,
        unlockCondition: 'Complete 5 flood preparedness tasks',
        details: [
            'Complete emergency evacuation plan for floods',
            'Create flood emergency kit',
            'Learn flood safety procedures',
            'Help 3 community members with flood prep',
            'Complete flood awareness quiz',
        ],
        relatedTasks: [
            'Create Emergency Contact List',
            'Prepare Evacuation Kit',
            'Document Home Contents',
            'Practice Evacuation Drill',
            'Create Family Communication Plan',
        ],
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <MaterialIcons name="chevron-left" size={28} color="#06b6d4" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Badge Details</Text>
                <View style={{ width: 28 }} />
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Badge Display */}
                <View style={styles.badgeDisplay}>
                    <View
                        style={[
                            styles.badgeIcon,
                            badge.unlocked ? styles.badgeUnlocked : styles.badgeLocked,
                        ]}
                    >
                        <MaterialIcons
                            name={badge.icon as any}
                            size={56}
                            color={badge.unlocked ? '#fff' : '#94a3b8'}
                        />
                    </View>

                    {!badge.unlocked && (
                        <View style={styles.lockBadge}>
                            <MaterialIcons name="lock" size={16} color="#94a3b8" />
                        </View>
                    )}

                    <Text style={styles.badgeName}>{badge.name}</Text>
                    <Text style={styles.badgeDescription}>{badge.description}</Text>

                    {badge.unlocked && (
                        <View style={styles.unlockedInfo}>
                            <MaterialIcons name="check-circle" size={16} color="#10b981" />
                            <Text style={styles.unlockedText}>
                                Unlocked on {badge.unlockedDate}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Badge Stats */}
                <View style={styles.statsGrid}>
                    <View style={styles.statCard}>
                        <Text style={styles.statValue}>+{badge.points}</Text>
                        <Text style={styles.statLabel}>Points</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statValue}>{badge.rarity}</Text>
                        <Text style={styles.statLabel}>Rarity</Text>
                    </View>
                    {!badge.unlocked && (
                        <View style={styles.statCard}>
                            <Text style={styles.statValue}>{badge.progress}%</Text>
                            <Text style={styles.statLabel}>Progress</Text>
                        </View>
                    )}
                </View>

                {/* Unlock Condition */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>How to Unlock</Text>
                    <View style={styles.conditionBox}>
                        <MaterialIcons
                            name="flag"
                            size={18}
                            color={badge.unlocked ? '#10b981' : '#f59e0b'}
                        />
                        <Text style={styles.conditionText}>{badge.unlockCondition}</Text>
                    </View>
                </View>

                {/* Requirements List */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Requirements</Text>
                    {badge.details.map((detail, index) => (
                        <View key={index} style={styles.requirementItem}>
                            <View
                                style={[
                                    styles.checkCircle,
                                    badge.unlocked && styles.checkCircleCompleted,
                                ]}
                            >
                                {badge.unlocked && (
                                    <MaterialIcons name="check" size={12} color="#fff" />
                                )}
                            </View>
                            <Text style={styles.requirementText}>{detail}</Text>
                        </View>
                    ))}
                </View>

                {/* Related Tasks */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Related Tasks</Text>
                    {badge.relatedTasks.map((task, index) => (
                        <TouchableOpacity key={index} style={styles.taskItem}>
                            <View style={styles.taskDot} />
                            <Text style={styles.taskText}>{task}</Text>
                            <MaterialIcons name="chevron-right" size={18} color="#94a3b8" />
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f172a',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#1e293b',
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
    },
    scrollContent: {
        paddingBottom: 32,
    },
    badgeDisplay: {
        alignItems: 'center',
        paddingVertical: 32,
    },
    badgeIcon: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        position: 'relative',
    },
    badgeUnlocked: {
        backgroundColor: '#06b6d4',
    },
    badgeLocked: {
        backgroundColor: '#334155',
    },
    lockBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#0f172a',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#334155',
    },
    badgeName: {
        fontSize: 20,
        fontWeight: '700',
        color: '#fff',
        marginBottom: 6,
    },
    badgeDescription: {
        fontSize: 13,
        color: '#94a3b8',
        textAlign: 'center',
        marginBottom: 12,
    },
    unlockedInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    unlockedText: {
        fontSize: 12,
        color: '#10b981',
        fontWeight: '500',
    },
    statsGrid: {
        flexDirection: 'row',
        gap: 12,
        paddingHorizontal: 16,
        marginTop: 12,
        marginBottom: 12,
    },
    statCard: {
        flex: 1,
        backgroundColor: '#1e293b',
        borderRadius: 8,
        padding: 12,
        alignItems: 'center',
    },
    statValue: {
        fontSize: 16,
        fontWeight: '700',
        color: '#06b6d4',
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 11,
        color: '#94a3b8',
    },
    section: {
        paddingHorizontal: 16,
        marginTop: 20,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
        marginBottom: 12,
    },
    conditionBox: {
        flexDirection: 'row',
        gap: 12,
        backgroundColor: '#1e293b',
        borderRadius: 8,
        padding: 12,
        borderLeftWidth: 3,
        borderLeftColor: '#f59e0b',
        alignItems: 'center',
    },
    conditionText: {
        fontSize: 13,
        color: '#cbd5e1',
        flex: 1,
    },
    requirementItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 10,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#334155',
    },
    checkCircle: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#94a3b8',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 2,
    },
    checkCircleCompleted: {
        backgroundColor: '#10b981',
        borderColor: '#10b981',
    },
    requirementText: {
        fontSize: 13,
        color: '#cbd5e1',
        flex: 1,
        marginTop: 2,
    },
    taskItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: '#1e293b',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
        marginBottom: 8,
    },
    taskDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#06b6d4',
    },
    taskText: {
        fontSize: 13,
        color: '#cbd5e1',
        flex: 1,
    },
});

export default BadgeDetailScreen;
