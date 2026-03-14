/**
 * Badge System Helpers
 * Manage badge definitions, unlocking, and progress tracking
 */

import { ensureDatabaseReady } from '../database/DatabaseInit';
import { BadgeDefinition, BadgeProgress } from '../types/badges';
import { generateBadgeId } from '../utils/idGenerator';

/**
 * All badge definitions
 */
export const BADGE_DEFINITIONS: BadgeDefinition[] = [
    // Bronze Badges (10 points each)
    {
        id: 'first_step',
        name: 'First Step',
        tier: 'bronze',
        icon: 'directions-walk',
        description: 'Complete your first task',
        points: 10,
        unlockCondition: 'Complete 1 task',
    },
    {
        id: 'prepared',
        name: 'Prepared',
        tier: 'bronze',
        icon: 'check-circle',
        description: 'Complete 5 preparedness tasks',
        points: 10,
        unlockCondition: 'Complete 5 tasks',
    },
    {
        id: 'explorer',
        name: 'Explorer',
        tier: 'bronze',
        icon: 'explore',
        description: 'Visit all app sections',
        points: 10,
        unlockCondition: 'Use Home, Tasks, Map, Forum, Profile',
    },
    {
        id: 'helper',
        name: 'Helper',
        tier: 'bronze',
        icon: 'favorite',
        description: 'Post in the community forum',
        points: 10,
        unlockCondition: 'Create 1 forum post',
    },

    // Silver Badges (25 points each)
    {
        id: 'disaster_ready',
        name: 'Disaster Ready',
        tier: 'silver',
        icon: 'security',
        description: 'Complete 15 preparedness tasks',
        points: 25,
        unlockCondition: 'Complete 15 tasks',
    },
    {
        id: 'community_leader',
        name: 'Community Leader',
        tier: 'silver',
        icon: 'group',
        description: 'Create 10 forum posts',
        points: 25,
        unlockCondition: 'Create 10 forum posts',
    },
    {
        id: 'kit_master',
        name: '100% Kit',
        tier: 'silver',
        icon: 'backpack',
        description: 'Complete the emergency kit checklist',
        points: 25,
        unlockCondition: 'Select all emergency kit items',
    },
    {
        id: 'knowledge_master',
        name: 'Knowledge Master',
        tier: 'silver',
        icon: 'school',
        description: 'Read all available guides',
        points: 25,
        unlockCondition: 'Read all 5 disaster guides',
    },

    // Gold Badges (50 points each)
    {
        id: 'ultimate_protector',
        name: 'Ultimate Protector',
        tier: 'gold',
        icon: 'shield',
        description: 'Reach 100% preparedness level',
        points: 50,
        unlockCondition: 'Achieve 100% preparedness',
    },
    {
        id: 'warrior_30',
        name: '30-Day Warrior',
        tier: 'gold',
        icon: 'local-fire-department',
        description: 'Use the app for 30 consecutive days',
        points: 50,
        unlockCondition: 'Maintain 30-day streak',
    },
    {
        id: 'expert_responder',
        name: 'Expert Responder',
        tier: 'gold',
        icon: 'verified',
        description: 'Complete tasks in all 4 disaster categories',
        points: 50,
        unlockCondition: 'Complete tasks in all categories',
    },
    {
        id: 'community_champion',
        name: 'Community Champion',
        tier: 'gold',
        icon: 'star',
        description: 'Create 50 forum posts',
        points: 50,
        unlockCondition: 'Create 50 forum posts',
    },
];

/**
 * Initialize badge system - create badge entries for user
 */
export const initializeBadgesForUser = async (userId: string): Promise<void> => {
    try {
        const db = await ensureDatabaseReady();

        // Check if badges already initialized for this user
        const existingCount = await db.getFirstAsync<{ count: number }>(
            `SELECT COUNT(*) as count FROM badges_table WHERE user_id = ?`,
            [userId]
        );

        if (existingCount && existingCount.count > 0) {
            return; // Already initialized
        }

        // Initialize all badges for user (unlocked = false)
        for (const badgeDef of BADGE_DEFINITIONS) {
            const badgeId = generateBadgeId();
            await db.runAsync(
                `INSERT INTO badges_table (badge_id, user_id, badge_name, badge_icon_path, unlock_condition)
                VALUES (?, ?, ?, ?, ?)`,
                [badgeId, userId, badgeDef.name, badgeDef.icon, badgeDef.unlockCondition]
            );
        }

        console.log('[BadgeHelpers] ✅ Initialized', BADGE_DEFINITIONS.length, 'badges for user', userId);
    } catch (error) {
        console.error('[BadgeHelpers] Error initializing badges:', error);
        throw error;
    }
};

/**
 * Check and unlock badges based on user progress
 */
export const checkAndUnlockBadges = async (userId: string = 'default_user'): Promise<string[]> => {
    try {
        const db = await ensureDatabaseReady();
        const unlockedBadges: string[] = [];

        // Get user statistics
        const tasksResult = await db.getFirstAsync<{ completed: number; total: number }>(
            `SELECT 
                COUNT(CASE WHEN is_completed = 1 THEN 1 END) as completed,
                COUNT(*) as total
            FROM preparedness_tasks_table
            WHERE user_id = ?`,
            [userId]
        );

        const completedTasks = tasksResult?.completed || 0;
        const totalTasks = tasksResult?.total || 0;

        // Get forum posts count
        const postsResult = await db.getFirstAsync<{ count: number }>(
            `SELECT COUNT(*) as count FROM forum_posts_table WHERE user_id = ? AND is_deleted = 0`,
            [userId]
        );
        const forumPostsCount = postsResult?.count || 0;

        // Get preparedness level
        const preparednessLevel = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

        // Check each badge
        const badgeUnlocks = [
            {
                badgeId: 'first_step',
                unlocked: completedTasks >= 1,
            },
            {
                badgeId: 'prepared',
                unlocked: completedTasks >= 5,
            },
            {
                badgeId: 'disaster_ready',
                unlocked: completedTasks >= 15,
            },
            {
                badgeId: 'helper',
                unlocked: forumPostsCount >= 1,
            },
            {
                badgeId: 'community_leader',
                unlocked: forumPostsCount >= 10,
            },
            {
                badgeId: 'community_champion',
                unlocked: forumPostsCount >= 50,
            },
            {
                badgeId: 'ultimate_protector',
                unlocked: preparednessLevel >= 100,
            },
        ];

        // Unlock badges that should be unlocked
        for (const { badgeId, unlocked } of badgeUnlocks) {
            if (unlocked) {
                const badgeDef = BADGE_DEFINITIONS.find((b) => b.id === badgeId);
                if (!badgeDef) continue;

                const already = await db.getFirstAsync<{ earned_date: string | null }>(
                    `SELECT earned_date FROM badges_table WHERE user_id = ? AND badge_name = ?`,
                    [userId, badgeDef.name]
                );

                if (!already || !already.earned_date) {
                    await unlockBadge(userId, badgeId);
                    unlockedBadges.push(badgeId);
                    console.log('[BadgeHelpers] ✅ Badge unlocked:', badgeDef.name);
                }
            }
        }

        return unlockedBadges;
    } catch (error) {
        console.error('[BadgeHelpers] Error checking badges:', error);
        return [];
    }
};

/**
 * Unlock a specific badge for a user
 */
export const unlockBadge = async (userId: string, badgeId: string): Promise<boolean> => {
    try {
        const db = await ensureDatabaseReady();
        const badgeDef = BADGE_DEFINITIONS.find((b) => b.id === badgeId);

        if (!badgeDef) {
            console.error('[BadgeHelpers] Badge not found:', badgeId);
            return false;
        }

        const result = await db.getFirstAsync(
            `SELECT badge_id FROM badges_table WHERE user_id = ? AND badge_name = ?`,
            [userId, badgeDef.name]
        );

        if (result) {
            await db.runAsync(
                `UPDATE badges_table SET earned_date = datetime('now') WHERE user_id = ? AND badge_name = ?`,
                [userId, badgeDef.name]
            );
        } else {
            const badgeId = generateBadgeId();
            await db.runAsync(
                `INSERT INTO badges_table (badge_id, user_id, badge_name, badge_icon_path, unlock_condition, earned_date)
                VALUES (?, ?, ?, ?, ?, datetime('now'))`,
                [badgeId, userId, badgeDef.name, badgeDef.icon, badgeDef.unlockCondition]
            );
        }

        console.log('[BadgeHelpers] ✅ Badge unlocked:', badgeDef.name, 'for user', userId);
        return true;
    } catch (error) {
        console.error('[BadgeHelpers] Error unlocking badge:', error);
        return false;
    }
};

/**
 * Get all badges for user with earned status
 */
export const getAllBadges = async (userId: string = 'default_user'): Promise<BadgeDefinition[]> => {
    try {
        const db = await ensureDatabaseReady();

        // Ensure badges initialized
        await initializeBadgesForUser(userId);

        const rows = await db.getAllAsync<any>(
            `SELECT badge_name, earned_date FROM badges_table WHERE user_id = ?`,
            [userId]
        );

        const earnedNames = new Set(rows.filter((r) => r.earned_date).map((r) => r.badge_name));

        return BADGE_DEFINITIONS.map((badge) => ({
            ...badge,
            unlockedAt: earnedNames.has(badge.name) ? new Date().toISOString() : undefined,
        }));
    } catch (error) {
        console.error('[BadgeHelpers] Error fetching badges:', error);
        return BADGE_DEFINITIONS;
    }
};

/**
 * Get badge progress
 */
export const getBadgeProgress = async (userId: string, badgeId: string): Promise<BadgeProgress | null> => {
    try {
        const badgeDef = BADGE_DEFINITIONS.find((b) => b.id === badgeId);
        if (!badgeDef) return null;

        const db = await ensureDatabaseReady();

        let current = 0;
        let target = 1;

        if (badgeId === 'first_step') {
            const result = await db.getFirstAsync<{ count: number }>(
                `SELECT COUNT(*) as count FROM preparedness_tasks_table WHERE user_id = ? AND is_completed = 1`,
                [userId]
            );
            current = result?.count || 0;
            target = 1;
        } else if (badgeId === 'prepared') {
            const result = await db.getFirstAsync<{ count: number }>(
                `SELECT COUNT(*) as count FROM preparedness_tasks_table WHERE user_id = ? AND is_completed = 1`,
                [userId]
            );
            current = result?.count || 0;
            target = 5;
        } else if (badgeId === 'disaster_ready') {
            const result = await db.getFirstAsync<{ count: number }>(
                `SELECT COUNT(*) as count FROM preparedness_tasks_table WHERE user_id = ? AND is_completed = 1`,
                [userId]
            );
            current = result?.count || 0;
            target = 15;
        } else if (badgeId === 'helper') {
            const result = await db.getFirstAsync<{ count: number }>(
                `SELECT COUNT(*) as count FROM forum_posts_table WHERE user_id = ? AND is_deleted = 0`,
                [userId]
            );
            current = result?.count || 0;
            target = 1;
        } else if (badgeId === 'community_leader') {
            const result = await db.getFirstAsync<{ count: number }>(
                `SELECT COUNT(*) as count FROM forum_posts_table WHERE user_id = ? AND is_deleted = 0`,
                [userId]
            );
            current = result?.count || 0;
            target = 10;
        } else if (badgeId === 'community_champion') {
            const result = await db.getFirstAsync<{ count: number }>(
                `SELECT COUNT(*) as count FROM forum_posts_table WHERE user_id = ? AND is_deleted = 0`,
                [userId]
            );
            current = result?.count || 0;
            target = 50;
        }

        return {
            badgeId,
            current: Math.min(current, target),
            target,
            percentage: Math.round((Math.min(current, target) / target) * 100),
        };
    } catch (error) {
        console.error('[BadgeHelpers] Error getting badge progress:', error);
        return null;
    }
};

/**
 * Calculate usage streak
 */
export const calculateStreak = async (userId: string = 'default_user'): Promise<number> => {
    try {
        const db = await ensureDatabaseReady();

        const result = await db.getFirstAsync<{ last_activity: string }>(
            `SELECT MAX(created_at) as last_activity FROM preparedness_tasks_table WHERE user_id = ?`,
            [userId]
        );

        if (!result?.last_activity) return 0;

        const lastActivity = new Date(result.last_activity);
        const today = new Date();

        const diffDays = Math.floor((today.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));

        // If last activity was today or yesterday, user has a streak
        return diffDays <= 1 ? 1 : 0;
    } catch (error) {
        console.error('[BadgeHelpers] Error calculating streak:', error);
        return 0;
    }
};

/**
 * Get badge by ID
 */
export const getBadgeDefinition = (badgeId: string): BadgeDefinition | undefined => {
    return BADGE_DEFINITIONS.find((b) => b.id === badgeId);
};
