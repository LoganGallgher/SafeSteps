/**
 * Profile and User Management Helpers
 */

import { ensureDatabaseReady } from '../database/DatabaseInit';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserProfile {
    user_id: string;
    username: string;
    email: string;
    created_at: string;
    total_points: number;
    preparedness_level: number;
}

/**
 * Get user profile
 */
export const getUserProfile = async (userId: string = 'default_user'): Promise<UserProfile | null> => {
    try {
        const db = await ensureDatabaseReady();
        const user = await db.getFirstAsync<UserProfile>(
            `SELECT user_id, username, email, created_at, total_points, preparedness_level
            FROM users_table WHERE user_id = ?`,
            [userId]
        );
        return user || null;
    } catch (error) {
        console.error('[ProfileHelpers] Error fetching user profile:', error);
        return null;
    }
};

/**
 * Update user profile
 */
export const updateUserProfile = async (
    userId: string,
    updates: Partial<{ username: string; email: string }>
): Promise<boolean> => {
    try {
        const db = await ensureDatabaseReady();

        const setClauses: string[] = [];
        const values: any[] = [];

        if (updates.username !== undefined) {
            setClauses.push('username = ?');
            values.push(updates.username);
        }
        if (updates.email !== undefined) {
            setClauses.push('email = ?');
            values.push(updates.email);
        }

        if (setClauses.length === 0) return true;

        values.push(userId);

        await db.runAsync(`UPDATE users_table SET ${setClauses.join(', ')} WHERE user_id = ?`, values);

        console.log('[ProfileHelpers] ✅ User profile updated');
        return true;
    } catch (error) {
        console.error('[ProfileHelpers] Error updating profile:', error);
        return false;
    }
};

/**
 * Get user statistics
 */
export const getUserStats = async (userId: string = 'default_user'): Promise<any> => {
    try {
        const db = await ensureDatabaseReady();

        const profile = await getUserProfile(userId);
        if (!profile) return null;

        // Get completed tasks count
        const tasksResult = await db.getFirstAsync<{ completed: number; total: number }>(
            `SELECT 
                COUNT(CASE WHEN is_completed = 1 THEN 1 END) as completed,
                COUNT(*) as total
            FROM preparedness_tasks_table
            WHERE user_id = ?`,
            [userId]
        );

        // Calculate preparedness level (percentage of completed tasks)
        const tasksCompleted = tasksResult?.completed || 0;
        const totalTasks = tasksResult?.total || 0;
        const preparednessLevel = totalTasks > 0 ? Math.round((tasksCompleted / totalTasks) * 100) : 0;

        // Get earned badges count
        const badgesResult = await db.getFirstAsync<{ count: number }>(
            `SELECT COUNT(*) as count FROM badges_table WHERE user_id = ? AND earned_date IS NOT NULL`,
            [userId]
        );

        return {
            ...profile,
            tasksCompleted,
            totalTasks,
            preparedness_level: preparednessLevel,
            badgesEarned: badgesResult?.count || 0,
            totalBadges: 12,
        };
    } catch (error) {
        console.error('[ProfileHelpers] Error getting user stats:', error);
        return null;
    }
};

/**
 * Save user setting
 */
export const saveSetting = async (userId: string, settingKey: string, value: any): Promise<boolean> => {
    try {
        const settingsKey = `settings_${userId}`;

        // Get existing settings
        const existingSettings = await AsyncStorage.getItem(settingsKey);
        const settings = existingSettings ? JSON.parse(existingSettings) : {};

        // Update the specific setting
        settings[settingKey] = value;

        // Save back to storage
        await AsyncStorage.setItem(settingsKey, JSON.stringify(settings));

        console.log('[ProfileHelpers] Setting saved:', settingKey, '=', value);
        return true;
    } catch (error) {
        console.error('[ProfileHelpers] Error saving setting:', error);
        return false;
    }
};

/**
 * Get user setting
 */
export const getSetting = async (userId: string, settingKey: string): Promise<any> => {
    try {
        const settingsKey = `settings_${userId}`;

        // Get settings from storage
        const settingsJson = await AsyncStorage.getItem(settingsKey);

        if (!settingsJson) {
            // Return defaults if no settings found
            const defaults: Record<string, any> = {
                notifications_enabled: true,
                dark_mode: true,
                text_size: 'normal',
                vibration_enabled: true,
                offline_mode: false,
                location_access: false,
            };
            return defaults[settingKey] ?? null;
        }

        const settings = JSON.parse(settingsJson);
        return settings[settingKey] ?? null;
    } catch (error) {
        console.error('[ProfileHelpers] Error getting setting:', error);
        return null;
    }
};

/**
 * Export user data as JSON
 */
export const exportUserData = async (userId: string = 'default_user'): Promise<string> => {
    try {
        const db = await ensureDatabaseReady();

        // Get profile
        const profile = await getUserProfile(userId);

        // Get completed tasks
        const tasks = await db.getAllAsync(
            `SELECT * FROM preparedness_tasks_table WHERE user_id = ? ORDER BY created_at DESC`,
            [userId]
        );

        // Get earned badges
        const badges = await db.getAllAsync(
            `SELECT * FROM badges_table WHERE user_id = ? AND earned_date IS NOT NULL ORDER BY earned_date DESC`,
            [userId]
        );

        // Get forum posts
        const posts = await db.getAllAsync(
            `SELECT * FROM forum_posts_table WHERE user_id = ? AND is_deleted = 0 ORDER BY created_at DESC`,
            [userId]
        );

        const exportData = {
            exportDate: new Date().toISOString(),
            profile,
            statistics: {
                totalPoints: profile?.total_points || 0,
                preparednessLevel: profile?.preparedness_level || 0,
                tasksCompleted: tasks?.length || 0,
                badgesEarned: badges?.length || 0,
                forumPosts: posts?.length || 0,
            },
            completedTasks: tasks || [],
            earnedBadges: badges || [],
            forumPosts: posts || [],
        };

        return JSON.stringify(exportData, null, 2);
    } catch (error) {
        console.error('[ProfileHelpers] Error exporting user data:', error);
        throw error;
    }
};

/**
 * Validate email
 */
export const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Validate username
 */
export const validateUsername = (username: string): boolean => {
    if (username.length < 2 || username.length > 20) return false;
    return /^[a-zA-Z0-9_]+$/.test(username);
};
