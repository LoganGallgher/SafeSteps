/**
 * Home Screen Helper Functions
 * Data fetching and calculation functions for the Home Screen
 */

import { ensureDatabaseReady } from '../database/DatabaseInit';

/**
 * Wait for database to be ready
 */
async function waitForDatabase(): Promise<any> {
    return ensureDatabaseReady();
}

export interface UserStats {
    totalPoints: number;
    preparednessLevel: number;
    badgesCount: number;
    tasksCompleted: number;
    lastLoginDate: string;
}

export interface Badge {
    id: string;
    name: string;
    description: string;
    progress: number;
    maxProgress: number;
    icon: string;
    color: string;
}

export interface Activity {
    id: string;
    taskTitle: string;
    pointsEarned: number;
    completedDate: string;
    icon: string;
}

/**
 * Get user statistics from database
 */
export async function getUserStats(): Promise<UserStats> {
    try {
        const db = await waitForDatabase();
        if (!db) {
            return {
                totalPoints: 0,
                preparednessLevel: 0,
                badgesCount: 0,
                tasksCompleted: 0,
                lastLoginDate: new Date().toISOString(),
            };
        }

        // Get total points
        const pointsResult = await (db as any).getAllAsync(
            `SELECT total_points as total FROM users_table WHERE user_id = ?`,
            ['default_user']
        );
        const totalPoints = pointsResult[0]?.total || 0;

        // Get tasks completed count
        const tasksResult = await (db as any).getAllAsync(
            `SELECT COUNT(*) as count FROM preparedness_tasks_table WHERE is_completed = 1 AND user_id = ?`,
            ['default_user']
        );
        const tasksCompleted = tasksResult[0]?.count || 0;

        // Get badges count
        const badgesResult = await (db as any).getAllAsync(
            `SELECT COUNT(*) as count FROM badges_table WHERE user_id = ?`,
            ['default_user']
        );
        const badgesCount = badgesResult[0]?.count || 0;

        // Calculate preparedness level (0-100%)
        const preparednessLevel = Math.min(100, tasksCompleted * 10);

        return {
            totalPoints,
            preparednessLevel,
            badgesCount,
            tasksCompleted,
            lastLoginDate: new Date().toISOString(),
        };
    } catch (error) {
        console.error('[HomeScreen] Error getting user stats:', error);
        return {
            totalPoints: 0,
            preparednessLevel: 0,
            badgesCount: 0,
            tasksCompleted: 0,
            lastLoginDate: new Date().toISOString(),
        };
    }
}

/**
 * Calculate preparedness level based on completed tasks and other factors
 */
export async function getPreparednessLevel(): Promise<number> {
    try {
        const db = await waitForDatabase();
        if (!db) return 0;

        const result = await (db as any).getFirstAsync(
            `SELECT 
                COUNT(CASE WHEN is_completed = 1 THEN 1 END) as completed_tasks,
                COUNT(*) as total_tasks
            FROM preparedness_tasks_table
            WHERE user_id = ?`,
            ['default_user']
        );

        if (!result) return 0;

        const { completed_tasks = 0, total_tasks = 0 } = result;

        // If no tasks exist, return 0
        if (total_tasks === 0) return 0;

        // Calculate percentage and ensure it's a valid number
        const percentage = Math.round((completed_tasks / total_tasks) * 100);
        return isNaN(percentage) ? 0 : percentage;
    } catch (error) {
        console.error('[HomeScreen] Error calculating preparedness level:', error);
        return 0;
    }
}

/**
 * Get the next badge to earn
 */
export async function getNextBadge(): Promise<Badge | null> {
    try {
        const db = await waitForDatabase();
        if (!db) return null;

        const earned = await (db as any).getAllAsync(
            `SELECT badge_id FROM badges_table WHERE user_id = ?`,
            ['default_user']
        );
        const earnedIds = new Set(earned.map((b: any) => b.badge_id));

        const tasksResult = await (db as any).getFirstAsync(
            `SELECT COUNT(*) as count FROM preparedness_tasks_table WHERE is_completed = 1 AND user_id = ?`,
            ['default_user']
        );
        const completedCount = tasksResult?.count || 0;

        const badgeDefinitions: Array<Badge & { requiredTasks: number }> = [
            {
                id: 'first_step',
                name: 'First Step',
                description: 'Complete 1 task',
                progress: 0,
                maxProgress: 1,
                icon: 'emoji-events',
                color: '#34C759',
                requiredTasks: 1,
            },
            {
                id: 'task_master',
                name: 'Task Master',
                description: 'Complete 5 tasks',
                progress: 0,
                maxProgress: 5,
                icon: 'military-tech',
                color: '#f59e0b',
                requiredTasks: 5,
            },
            {
                id: 'disaster_expert',
                name: 'Disaster Expert',
                description: 'Complete 10 tasks',
                progress: 0,
                maxProgress: 10,
                icon: 'workspace-premium',
                color: '#06b6d4',
                requiredTasks: 10,
            },
        ];

        const next = badgeDefinitions.find((b) => !earnedIds.has(b.id));
        if (!next) return null;

        return {
            ...next,
            progress: Math.min(completedCount, next.requiredTasks),
            maxProgress: next.requiredTasks,
        };
    } catch (error) {
        console.error('[HomeScreen] Error getting next badge:', error);
        return null;
    }
}

/**
 * Get recent activities (last 5 completed tasks)
 */
export async function getRecentActivities(): Promise<Activity[]> {
    try {
        const db = await waitForDatabase();
        if (!db) return [];

        const result = await (db as any).getAllAsync(
            `SELECT 
                task_id, task_name, points_reward, completed_date, category
            FROM preparedness_tasks_table 
            WHERE is_completed = 1 AND user_id = ?
            ORDER BY completed_date DESC 
            LIMIT 5`,
            ['default_user']
        );

        return result.map((task: any) => ({
            id: task.task_id,
            taskTitle: task.task_name,
            pointsEarned: task.points_reward || 0,
            completedDate: task.completed_date || new Date().toISOString(),
            icon: getCategoryIcon(task.category),
        }));
    } catch (error) {
        console.error('[HomeScreen] Error getting recent activities:', error);
        return [];
    }
}

/**
 * Get icon name for task category
 */
function getCategoryIcon(category: string): string {
    switch (category) {
        case 'flood':
            return 'water-drop';
        case 'earthquake':
            return 'terrain';
        case 'hurricane':
            return 'cloud';
        case 'fire':
            return 'local-fire-department';
        default:
            return 'check-circle';
    }
}

/**
 * Get color for task category
 */
export function getCategoryColor(category: string): string {
    switch (category) {
        case 'flood':
            return '#3b82f6';
        case 'earthquake':
            return '#ef4444';
        case 'hurricane':
            return '#f59e0b';
        case 'fire':
            return '#dc2626';
        default:
            return '#06b6d4';
    }
}

/**
 * Get total stats summary
 */
export async function getStatsummary() {
    try {
        const db = await waitForDatabase();
        const stats = await getUserStats();
        const preparednessLevel = await getPreparednessLevel();
        const nextBadge = await getNextBadge();
        const recentActivities = await getRecentActivities();

        return {
            ...stats,
            preparednessLevel,
            nextBadge,
            recentActivities,
        };
    } catch (error) {
        console.error('[HomeScreen] Error getting stats summary:', error);
        return {
            totalPoints: 0,
            preparednessLevel: 0,
            badgesCount: 0,
            tasksCompleted: 0,
            lastLoginDate: new Date().toISOString(),
            nextBadge: null,
            recentActivities: [],
        };
    }
}

/**
 * Format date to readable string
 */
export function formatDate(dateString: string): string {
    try {
        const date = new Date(dateString);

        // Get current date and yesterday in Singapore timezone
        const nowInSG = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' }));
        const yesterdayInSG = new Date(nowInSG);
        yesterdayInSG.setDate(yesterdayInSG.getDate() - 1);

        // Get the date in Singapore timezone
        const dateInSG = new Date(date.toLocaleString('en-US', { timeZone: 'Asia/Singapore' }));

        // Compare dates (year, month, day only)
        const isTodayInSG =
            dateInSG.getFullYear() === nowInSG.getFullYear() &&
            dateInSG.getMonth() === nowInSG.getMonth() &&
            dateInSG.getDate() === nowInSG.getDate();

        const isYesterdayInSG =
            dateInSG.getFullYear() === yesterdayInSG.getFullYear() &&
            dateInSG.getMonth() === yesterdayInSG.getMonth() &&
            dateInSG.getDate() === yesterdayInSG.getDate();

        if (isTodayInSG) {
            return `Today at ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Singapore' })}`;
        } else if (isYesterdayInSG) {
            return `Yesterday at ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Singapore' })}`;
        } else {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'Asia/Singapore' });
        }
    } catch (error) {
        return 'Unknown date';
    }
}
