/**
 * Home Screen UI Components
 * Reusable components for the Home Screen dashboard
 */

import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    Dimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge } from './HomeScreenHelpers';

const { width } = Dimensions.get('window');

// ==========================================
// Progress Circle Component
// ==========================================
interface ProgressCircleProps {
    progress: number;
    size?: number;
    strokeWidth?: number;
    title: string;
}

export const ProgressCircle: React.FC<ProgressCircleProps> = ({
    progress,
    size = 180,
    strokeWidth = 12,
    title,
}) => {
    const animatedValue = useState(new Animated.Value(0))[0];
    const circumference = 2 * Math.PI * ((size - strokeWidth) / 2);

    useEffect(() => {
        Animated.timing(animatedValue, {
            toValue: progress,
            duration: 1000,
            useNativeDriver: false,
        }).start();
    }, [progress]);

    const getColor = (value: number) => {
        if (value < 33) return '#FF3B30'; // Red
        if (value < 67) return '#f59e0b'; // Yellow
        return '#34C759'; // Green
    };

    const strokeDashoffset = animatedValue.interpolate({
        inputRange: [0, 100],
        outputRange: [circumference, 0],
    });

    return (
        <View style={[styles.progressCircleContainer, { height: size + 40 }]}>
            <View style={{ position: 'relative', width: size, height: size }}>
                {/* Background circle */}
                <View
                    style={[
                        styles.progressCircleBg,
                        {
                            width: size,
                            height: size,
                            borderRadius: size / 2,
                            borderWidth: strokeWidth,
                            borderColor: '#334155',
                        },
                    ]}
                />

                {/* Animated progress circle */}
                <Animated.View
                    style={[
                        styles.progressCircleProgress,
                        {
                            width: size,
                            height: size,
                            borderRadius: size / 2,
                            borderWidth: strokeWidth,
                            borderColor: getColor(progress),
                            opacity: animatedValue.interpolate({
                                inputRange: [0, 100],
                                outputRange: [0.5, 1],
                            }),
                        },
                    ]}
                />

                {/* Center text */}
                <View style={styles.progressCircleCenter}>
                    <Text style={styles.progressCirclePercentage}>{Math.round(progress)}%</Text>
                    <Text style={styles.progressCircleLabel}>{title}</Text>
                </View>
            </View>
        </View>
    );
};

// ==========================================
// Stats Card Component
// ==========================================
interface StatsCardProps {
    icon: string;
    title: string;
    value: string | number;
    color?: string;
    onPress?: () => void;
}

export const StatsCard: React.FC<StatsCardProps> = ({
    icon,
    title,
    value,
    color = '#06b6d4',
    onPress,
}) => {
    return (
        <TouchableOpacity
            style={styles.statsCard}
            onPress={onPress}
            activeOpacity={0.8}
        >
            <View style={[styles.statsIconContainer, { backgroundColor: `${color}20` }]}>
                <MaterialIcons name={icon as any} size={24} color={color} />
            </View>
            <View style={styles.statsContent}>
                <Text style={styles.statsTitle}>{title}</Text>
                <Text style={styles.statsValue}>{value}</Text>
            </View>
            <MaterialIcons name="chevron-right" size={20} color="#94a3b8" />
        </TouchableOpacity>
    );
};

// ==========================================
// Badge Card Component
// ==========================================
interface BadgeCardProps {
    badge: Badge | null;
    onPress?: () => void;
}

export const BadgeCard: React.FC<BadgeCardProps> = ({ badge, onPress }) => {
    if (!badge) {
        return (
            <View style={styles.badgeCard}>
                <Text style={styles.badgeCardEmpty}>All badges unlocked! 🎉</Text>
            </View>
        );
    }

    const progress = badge.maxProgress > 0 ? (badge.progress / badge.maxProgress) * 100 : 0;

    return (
        <TouchableOpacity
            style={[styles.badgeCard, { borderColor: badge.color }]}
            onPress={onPress}
            activeOpacity={0.8}
        >
            <View style={styles.badgeCardContent}>
                <View style={[styles.badgeIcon, { backgroundColor: `${badge.color}20` }]}>
                    <MaterialIcons name={badge.icon as any} size={28} color={badge.color} />
                </View>
                <View style={styles.badgeInfo}>
                    <Text style={styles.badgeName}>{badge.name}</Text>
                    <Text style={styles.badgeDescription}>{badge.description}</Text>
                    <View style={styles.badgeProgressBar}>
                        <View
                            style={[
                                styles.badgeProgressFill,
                                {
                                    width: `${progress}%`,
                                    backgroundColor: badge.color,
                                },
                            ]}
                        />
                    </View>
                    <Text style={styles.badgeProgress}>
                        {badge.progress}/{badge.maxProgress} Progress
                    </Text>
                </View>
            </View>
            <MaterialIcons name="lock-outline" size={20} color={badge.color} />
        </TouchableOpacity>
    );
};

// ==========================================
// Activity Item Component
// ==========================================
interface ActivityItemProps {
    taskTitle: string;
    pointsEarned: number;
    completedDate: string;
    icon: string;
    color?: string;
}

export const ActivityItem: React.FC<ActivityItemProps> = ({
    taskTitle,
    pointsEarned,
    completedDate,
    icon,
    color = '#06b6d4',
}) => {
    return (
        <View style={styles.activityItem}>
            <View style={[styles.activityIcon, { backgroundColor: `${color}20` }]}>
                <MaterialIcons name={icon as any} size={18} color={color} />
            </View>
            <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>{taskTitle}</Text>
                <Text style={styles.activityDate}>{completedDate}</Text>
            </View>
            <View style={styles.activityPoints}>
                <MaterialIcons name="star" size={16} color="#f59e0b" />
                <Text style={styles.activityPointsValue}>+{pointsEarned}</Text>
            </View>
        </View>
    );
};

// ==========================================
// Quick Action Button Component
// ==========================================
interface QuickActionButtonProps {
    icon: string;
    label: string;
    color: string;
    onPress: () => void;
}

export const QuickActionButton: React.FC<QuickActionButtonProps> = ({
    icon,
    label,
    color,
    onPress,
}) => {
    return (
        <TouchableOpacity
            style={[styles.quickActionButton, { borderColor: color }]}
            onPress={onPress}
            activeOpacity={0.8}
        >
            <View style={[styles.quickActionIcon, { backgroundColor: `${color}20` }]}>
                <MaterialIcons name={icon as any} size={24} color={color} />
            </View>
            <Text style={styles.quickActionLabel}>{label}</Text>
        </TouchableOpacity>
    );
};

// ==========================================
// Section Header Component
// ==========================================
interface SectionHeaderProps {
    title: string;
    icon?: string;
    onViewAll?: () => void;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
    title,
    icon,
    onViewAll,
}) => {
    return (
        <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleContainer}>
                {icon && <MaterialIcons name={icon as any} size={20} color="#06b6d4" />}
                <Text style={styles.sectionTitle}>{title}</Text>
            </View>
            {onViewAll && (
                <TouchableOpacity onPress={onViewAll}>
                    <Text style={styles.viewAllText}>View all</Text>
                </TouchableOpacity>
            )}
        </View>
    );
};

// ==========================================
// Styles
// ==========================================
const styles = StyleSheet.create({
    // Progress Circle
    progressCircleContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    progressCircleBg: {
        position: 'absolute',
        backgroundColor: '#1e293b',
    },
    progressCircleProgress: {
        position: 'absolute',
    },
    progressCircleCenter: {
        position: 'absolute',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        height: '100%',
    },
    progressCirclePercentage: {
        fontSize: 32,
        fontWeight: '700',
        color: '#fff',
    },
    progressCircleLabel: {
        fontSize: 12,
        color: '#94a3b8',
        marginTop: 4,
    },

    // Stats Card
    statsCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1e293b',
        borderRadius: 12,
        padding: 14,
        marginBottom: 10,
        gap: 12,
    },
    statsIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statsContent: {
        flex: 1,
    },
    statsTitle: {
        fontSize: 12,
        color: '#94a3b8',
        marginBottom: 2,
    },
    statsValue: {
        fontSize: 18,
        fontWeight: '700',
        color: '#fff',
    },

    // Badge Card
    badgeCard: {
        backgroundColor: '#1e293b',
        borderRadius: 12,
        padding: 14,
        marginBottom: 16,
        borderWidth: 2,
        borderColor: '#334155',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    badgeCardEmpty: {
        fontSize: 14,
        fontWeight: '600',
        color: '#06b6d4',
        textAlign: 'center',
        width: '100%',
        paddingVertical: 20,
    },
    badgeCardContent: {
        flex: 1,
        flexDirection: 'row',
        gap: 12,
    },
    badgeIcon: {
        width: 52,
        height: 52,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    badgeInfo: {
        flex: 1,
        justifyContent: 'center',
    },
    badgeName: {
        fontSize: 14,
        fontWeight: '700',
        color: '#fff',
        marginBottom: 2,
    },
    badgeDescription: {
        fontSize: 11,
        color: '#94a3b8',
        marginBottom: 6,
    },
    badgeProgressBar: {
        height: 4,
        backgroundColor: '#334155',
        borderRadius: 2,
        marginBottom: 4,
        overflow: 'hidden',
    },
    badgeProgressFill: {
        height: 4,
        borderRadius: 2,
    },
    badgeProgress: {
        fontSize: 10,
        color: '#94a3b8',
    },

    // Activity Item
    activityItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#334155',
        gap: 10,
    },
    activityIcon: {
        width: 40,
        height: 40,
        borderRadius: 6,
        justifyContent: 'center',
        alignItems: 'center',
    },
    activityContent: {
        flex: 1,
    },
    activityTitle: {
        fontSize: 13,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 2,
    },
    activityDate: {
        fontSize: 11,
        color: '#94a3b8',
    },
    activityPoints: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    activityPointsValue: {
        fontSize: 12,
        fontWeight: '700',
        color: '#f59e0b',
    },

    // Quick Action Button
    quickActionButton: {
        backgroundColor: '#1e293b',
        borderRadius: 12,
        padding: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: 6,
        borderWidth: 2,
        minWidth: 90,
        minHeight: 120,
    },
    quickActionIcon: {
        width: 48,
        height: 48,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    quickActionLabel: {
        fontSize: 11,
        fontWeight: '600',
        color: '#cbd5e1',
        textAlign: 'center',
    },

    // Section Header
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 24,
        marginBottom: 12,
        paddingHorizontal: 16,
    },
    sectionTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
    },
    viewAllText: {
        fontSize: 12,
        color: '#06b6d4',
        fontWeight: '600',
    },
});
