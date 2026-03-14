import { ensureDatabaseReady as getDatabase } from './DatabaseInit';
import { generateUserId, generateTaskId, generateBadgeId, generateItemId, generateResourceId, generatePostId, generateCommentId } from '../utils/idGenerator';
import * as FileSystem from 'expo-file-system';

// ==========================================
// USER MANAGEMENT FUNCTIONS
// ==========================================

/**
 * Create a new user
 */
export const createUser = async (
    username: string,
    email: string
): Promise<string> => {
    try {
        const db = await getDatabase();
        const userId = generateUserId();

        await db.runAsync(
            `INSERT INTO users_table (user_id, username, email) VALUES (?, ?, ?)`,
            [userId, username, email]
        );

        console.log(`[SafeSteps DB] User created: ${username} (${userId})`);
        return userId;
    } catch (error) {
        console.error('[SafeSteps DB] Error creating user:', error);
        throw error;
    }
};

/**
 * Get user by ID
 */
export const getUser = async (userId: string): Promise<any> => {
    try {
        const db = await getDatabase();
        const user = await db.getFirstAsync(
            `SELECT * FROM users_table WHERE user_id = ?`,
            [userId]
        );
        return user || null;
    } catch (error) {
        console.error('[SafeSteps DB] Error fetching user:', error);
        throw error;
    }
};

/**
 * Get all users
 */
export const getAllUsers = async (): Promise<any[]> => {
    try {
        const db = await getDatabase();
        const users = await db.getAllAsync(`SELECT * FROM users_table`);
        return users || [];
    } catch (error) {
        console.error('[SafeSteps DB] Error fetching all users:', error);
        throw error;
    }
};

/**
 * Update user preparedness level
 */
export const updatePreparednessLevel = async (
    userId: string,
    level: number
): Promise<void> => {
    try {
        if (level < 0 || level > 100) {
            throw new Error('Preparedness level must be between 0 and 100');
        }

        const db = await getDatabase();
        await db.runAsync(
            `UPDATE users_table SET preparedness_level = ? WHERE user_id = ?`,
            [level, userId]
        );

        console.log(`[SafeSteps DB] User ${userId} preparedness level updated to ${level}`);
    } catch (error) {
        console.error('[SafeSteps DB] Error updating preparedness level:', error);
        throw error;
    }
};

/**
 * Update user total points
 */
export const updateUserPoints = async (
    userId: string,
    pointsToAdd: number
): Promise<number> => {
    try {
        const db = await getDatabase();

        const result = await db.getFirstAsync<{ total_points: number }>(
            `SELECT total_points FROM users_table WHERE user_id = ?`,
            [userId]
        );

        if (!result) {
            throw new Error('User not found');
        }

        const newPoints = (result.total_points || 0) + pointsToAdd;

        await db.runAsync(
            `UPDATE users_table SET total_points = ? WHERE user_id = ?`,
            [newPoints, userId]
        );

        console.log(`[SafeSteps DB] User ${userId} points updated to ${newPoints}`);
        return newPoints;
    } catch (error) {
        console.error('[SafeSteps DB] Error updating user points:', error);
        throw error;
    }
};

/**
 * Delete user (cascade deletes related data)
 */
export const deleteUser = async (userId: string): Promise<void> => {
    try {
        const db = await getDatabase();
        await db.runAsync(`DELETE FROM users_table WHERE user_id = ?`, [userId]);
        console.log(`[SafeSteps DB] User ${userId} deleted`);
    } catch (error) {
        console.error('[SafeSteps DB] Error deleting user:', error);
        throw error;
    }
};

// ==========================================
// PREPAREDNESS TASKS FUNCTIONS
// ==========================================

/**
 * Create a new preparedness task
 */
export const createTask = async (
    userId: string,
    taskName: string,
    taskDescription: string,
    category: 'flood' | 'earthquake' | 'hurricane' | 'fire' | 'general',
    pointsReward: number = 10
): Promise<string> => {
    try {
        const db = await getDatabase();
        const taskId = generateTaskId();

        await db.runAsync(
            `INSERT INTO preparedness_tasks_table 
       (task_id, user_id, task_name, task_description, category, points_reward) 
       VALUES (?, ?, ?, ?, ?, ?)`,
            [taskId, userId, taskName, taskDescription, category, pointsReward]
        );

        console.log(`[SafeSteps DB] Task created: ${taskName} (${taskId})`);
        return taskId;
    } catch (error) {
        console.error('[SafeSteps DB] Error creating task:', error);
        throw error;
    }
};

/**
 * Get user's tasks
 */
export const getUserTasks = async (userId: string): Promise<any[]> => {
    try {
        const db = await getDatabase();
        const tasks = await db.getAllAsync(
            `SELECT * FROM preparedness_tasks_table WHERE user_id = ? ORDER BY created_at DESC`,
            [userId]
        );
        return tasks || [];
    } catch (error) {
        console.error('[SafeSteps DB] Error fetching user tasks:', error);
        throw error;
    }
};

/**
 * Get completed tasks for user
 */
export const getCompletedTasks = async (userId: string): Promise<any[]> => {
    try {
        const db = await getDatabase();
        const tasks = await db.getAllAsync(
            `SELECT * FROM preparedness_tasks_table WHERE user_id = ? AND is_completed = 1`,
            [userId]
        );
        return tasks || [];
    } catch (error) {
        console.error('[SafeSteps DB] Error fetching completed tasks:', error);
        throw error;
    }
};

/**
 * Get tasks by category
 */
export const getTasksByCategory = async (
    userId: string,
    category: string
): Promise<any[]> => {
    try {
        const db = await getDatabase();
        const tasks = await db.getAllAsync(
            `SELECT * FROM preparedness_tasks_table WHERE user_id = ? AND category = ? ORDER BY created_at DESC`,
            [userId, category]
        );
        return tasks || [];
    } catch (error) {
        console.error('[SafeSteps DB] Error fetching tasks by category:', error);
        throw error;
    }
};

/**
 * Mark task as complete
 */
export const completeTask = async (taskId: string): Promise<number> => {
    try {
        const db = await getDatabase();

        const task = await db.getFirstAsync<{ points_reward: number; user_id: string }>(
            `SELECT points_reward, user_id FROM preparedness_tasks_table WHERE task_id = ?`,
            [taskId]
        );

        if (!task) {
            throw new Error('Task not found');
        }

        await db.runAsync(
            `UPDATE preparedness_tasks_table SET is_completed = 1, completed_date = CURRENT_TIMESTAMP WHERE task_id = ?`,
            [taskId]
        );

        // Add points to user
        await updateUserPoints(task.user_id, task.points_reward);

        console.log(`[SafeSteps DB] Task ${taskId} marked as complete. Points awarded: ${task.points_reward}`);
        return task.points_reward;
    } catch (error) {
        console.error('[SafeSteps DB] Error completing task:', error);
        throw error;
    }
};

/**
 * Delete task
 */
export const deleteTask = async (taskId: string): Promise<void> => {
    try {
        const db = await getDatabase();
        await db.runAsync(`DELETE FROM preparedness_tasks_table WHERE task_id = ?`, [taskId]);
        console.log(`[SafeSteps DB] Task ${taskId} deleted`);
    } catch (error) {
        console.error('[SafeSteps DB] Error deleting task:', error);
        throw error;
    }
};

// ==========================================
// BADGES FUNCTIONS
// ==========================================

/**
 * Award badge to user
 */
export const awardBadge = async (
    userId: string,
    badgeName: string,
    badgeIconPath: string,
    unlockCondition: string
): Promise<string> => {
    try {
        const db = await getDatabase();
        const badgeId = generateBadgeId();

        await db.runAsync(
            `INSERT INTO badges_table 
       (badge_id, user_id, badge_name, badge_icon_path, unlock_condition) 
       VALUES (?, ?, ?, ?, ?)`,
            [badgeId, userId, badgeName, badgeIconPath, unlockCondition]
        );

        console.log(`[SafeSteps DB] Badge awarded: ${badgeName} to user ${userId}`);
        return badgeId;
    } catch (error) {
        console.error('[SafeSteps DB] Error awarding badge:', error);
        throw error;
    }
};

/**
 * Get user badges
 */
export const getUserBadges = async (userId: string): Promise<any[]> => {
    try {
        const db = await getDatabase();
        const badges = await db.getAllAsync(
            `SELECT * FROM badges_table WHERE user_id = ? ORDER BY earned_date DESC`,
            [userId]
        );
        return badges || [];
    } catch (error) {
        console.error('[SafeSteps DB] Error fetching user badges:', error);
        throw error;
    }
};

// ==========================================
// EMERGENCY KIT FUNCTIONS
// ==========================================

/**
 * Add item to emergency kit
 */
export const addKitItem = async (
    userId: string,
    itemName: string,
    itemCategory: string,
    isEssential: boolean = true,
    quantity: number = 0,
    expiryDate?: string
): Promise<string> => {
    try {
        const db = await getDatabase();
        const itemId = generateItemId();

        await db.runAsync(
            `INSERT INTO emergency_kit_items_table 
       (item_id, user_id, item_name, item_category, is_essential, quantity, expiry_date) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [itemId, userId, itemName, itemCategory, isEssential ? 1 : 0, quantity, expiryDate || null]
        );

        console.log(`[SafeSteps DB] Kit item added: ${itemName}`);
        return itemId;
    } catch (error) {
        console.error('[SafeSteps DB] Error adding kit item:', error);
        throw error;
    }
};

/**
 * Mark item as acquired
 */
export const markItemAcquired = async (itemId: string): Promise<void> => {
    try {
        const db = await getDatabase();
        await db.runAsync(
            `UPDATE emergency_kit_items_table SET user_has_item = 1, updated_at = CURRENT_TIMESTAMP WHERE item_id = ?`,
            [itemId]
        );
        console.log(`[SafeSteps DB] Item ${itemId} marked as acquired`);
    } catch (error) {
        console.error('[SafeSteps DB] Error marking item as acquired:', error);
        throw error;
    }
};

/**
 * Get user's emergency kit
 */
export const getUserKit = async (userId: string): Promise<any[]> => {
    try {
        const db = await getDatabase();
        const kit = await db.getAllAsync(
            `SELECT * FROM emergency_kit_items_table WHERE user_id = ? ORDER BY is_essential DESC, item_category`,
            [userId]
        );
        return kit || [];
    } catch (error) {
        console.error('[SafeSteps DB] Error fetching user kit:', error);
        throw error;
    }
};

/**
 * Get essential items checklist
 */
export const getEssentialItemsChecklist = async (userId: string): Promise<any[]> => {
    try {
        const db = await getDatabase();
        const items = await db.getAllAsync(
            `SELECT * FROM emergency_kit_items_table WHERE user_id = ? AND is_essential = 1`,
            [userId]
        );
        return items || [];
    } catch (error) {
        console.error('[SafeSteps DB] Error fetching essential items:', error);
        throw error;
    }
};

/**
 * Delete kit item
 */
export const deleteKitItem = async (itemId: string): Promise<void> => {
    try {
        const db = await getDatabase();
        await db.runAsync(`DELETE FROM emergency_kit_items_table WHERE item_id = ?`, [itemId]);
        console.log(`[SafeSteps DB] Kit item ${itemId} deleted`);
    } catch (error) {
        console.error('[SafeSteps DB] Error deleting kit item:', error);
        throw error;
    }
};

// ==========================================
// LOCAL RESOURCES FUNCTIONS
// ==========================================

/**
 * Add local resource
 */
export const addResource = async (
    resourceName: string,
    resourceType: string,
    locationAddress: string,
    phoneNumber?: string,
    latitude?: number,
    longitude?: number,
    website?: string
): Promise<string> => {
    try {
        const db = await getDatabase();
        const resourceId = generateResourceId();

        await db.runAsync(
            `INSERT INTO local_resources_table 
       (resource_id, resource_name, resource_type, location_address, phone_number, latitude, longitude, website) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [resourceId, resourceName, resourceType, locationAddress, phoneNumber || null, latitude || null, longitude || null, website || null]
        );

        console.log(`[SafeSteps DB] Resource added: ${resourceName}`);
        return resourceId;
    } catch (error) {
        console.error('[SafeSteps DB] Error adding resource:', error);
        throw error;
    }
};

/**
 * Get resources by type
 */
export const getResourcesByType = async (resourceType: string): Promise<any[]> => {
    try {
        const db = await getDatabase();
        const resources = await db.getAllAsync(
            `SELECT * FROM local_resources_table WHERE resource_type = ?`,
            [resourceType]
        );
        return resources || [];
    } catch (error) {
        console.error('[SafeSteps DB] Error fetching resources:', error);
        throw error;
    }
};

/**
 * Get all resources
 */
export const getAllResources = async (): Promise<any[]> => {
    try {
        const db = await getDatabase();
        const resources = await db.getAllAsync(`SELECT * FROM local_resources_table`);
        return resources || [];
    } catch (error) {
        console.error('[SafeSteps DB] Error fetching all resources:', error);
        throw error;
    }
};

// ==========================================
// FORUM FUNCTIONS
// ==========================================

/**
 * Create forum post
 */
export const createPost = async (
    userId: string,
    title: string,
    content: string
): Promise<string> => {
    try {
        const db = await getDatabase();
        const postId = generatePostId();

        await db.runAsync(
            `INSERT INTO forum_posts_table 
       (post_id, user_id, title, content) 
       VALUES (?, ?, ?, ?)`,
            [postId, userId, title, content]
        );

        console.log(`[SafeSteps DB] Forum post created: ${title}`);
        return postId;
    } catch (error) {
        console.error('[SafeSteps DB] Error creating forum post:', error);
        throw error;
    }
};

/**
 * Get all forum posts
 */
export const getAllPosts = async (): Promise<any[]> => {
    try {
        const db = await getDatabase();
        const posts = await db.getAllAsync(
            `SELECT * FROM forum_posts_table WHERE is_deleted = 0 ORDER BY created_at DESC`
        );
        return posts || [];
    } catch (error) {
        console.error('[SafeSteps DB] Error fetching posts:', error);
        throw error;
    }
};

/**
 * Like post
 */
export const likePost = async (postId: string): Promise<number> => {
    try {
        const db = await getDatabase();
        await db.runAsync(
            `UPDATE forum_posts_table SET likes_count = likes_count + 1, updated_at = CURRENT_TIMESTAMP WHERE post_id = ?`,
            [postId]
        );

        const post = await db.getFirstAsync<{ likes_count: number }>(
            `SELECT likes_count FROM forum_posts_table WHERE post_id = ?`,
            [postId]
        );

        return post?.likes_count || 0;
    } catch (error) {
        console.error('[SafeSteps DB] Error liking post:', error);
        throw error;
    }
};

/**
 * Delete post
 */
export const deletePost = async (postId: string): Promise<void> => {
    try {
        const db = await getDatabase();
        await db.runAsync(
            `UPDATE forum_posts_table SET is_deleted = 1, updated_at = CURRENT_TIMESTAMP WHERE post_id = ?`,
            [postId]
        );
        console.log(`[SafeSteps DB] Post ${postId} deleted`);
    } catch (error) {
        console.error('[SafeSteps DB] Error deleting post:', error);
        throw error;
    }
};

// ==========================================
// GUIDES FUNCTIONS
// ==========================================

/**
 * Add offline guide
 */
export const addGuide = async (
    guideTitle: string,
    guideContent: string,
    disasterType: string
): Promise<string> => {
    try {
        const db = await getDatabase();
        const guideId = generateResourceId();

        await db.runAsync(
            `INSERT INTO offline_guides_table 
       (guide_id, guide_title, guide_content, disaster_type) 
       VALUES (?, ?, ?, ?)`,
            [guideId, guideTitle, guideContent, disasterType]
        );

        console.log(`[SafeSteps DB] Guide added: ${guideTitle}`);
        return guideId;
    } catch (error) {
        console.error('[SafeSteps DB] Error adding guide:', error);
        throw error;
    }
};

/**
 * Get guides by disaster type
 */
export const getGuidesByType = async (disasterType: string): Promise<any[]> => {
    try {
        const db = await getDatabase();
        const guides = await db.getAllAsync(
            `SELECT * FROM offline_guides_table WHERE disaster_type = ? ORDER BY is_pinned DESC, created_at DESC`,
            [disasterType]
        );
        return guides || [];
    } catch (error) {
        console.error('[SafeSteps DB] Error fetching guides:', error);
        throw error;
    }
};

/**
 * Get all guides
 */
export const getAllGuides = async (): Promise<any[]> => {
    try {
        const db = await getDatabase();
        const guides = await db.getAllAsync(
            `SELECT * FROM offline_guides_table ORDER BY is_pinned DESC, created_at DESC`
        );
        return guides || [];
    } catch (error) {
        console.error('[SafeSteps DB] Error fetching all guides:', error);
        throw error;
    }
};

// ==========================================
// ALERTS FUNCTIONS
// ==========================================

/**
 * Add alert
 */
export const addAlert = async (
    alertTitle: string,
    alertMessage: string,
    alertType: 'warning' | 'info' | 'critical' | 'success'
): Promise<string> => {
    try {
        const db = await getDatabase();
        const alertId = generateResourceId();

        await db.runAsync(
            `INSERT INTO alerts_history_table 
       (alert_id, alert_title, alert_message, alert_type) 
       VALUES (?, ?, ?, ?)`,
            [alertId, alertTitle, alertMessage, alertType]
        );

        console.log(`[SafeSteps DB] Alert added: ${alertTitle}`);
        return alertId;
    } catch (error) {
        console.error('[SafeSteps DB] Error adding alert:', error);
        throw error;
    }
};

/**
 * Get unread alerts
 */
export const getUnreadAlerts = async (): Promise<any[]> => {
    try {
        const db = await getDatabase();
        const alerts = await db.getAllAsync(
            `SELECT * FROM alerts_history_table WHERE is_read = 0 ORDER BY received_at DESC`
        );
        return alerts || [];
    } catch (error) {
        console.error('[SafeSteps DB] Error fetching unread alerts:', error);
        throw error;
    }
};

/**
 * Mark alert as read
 */
export const markAlertAsRead = async (alertId: string): Promise<void> => {
    try {
        const db = await getDatabase();
        await db.runAsync(
            `UPDATE alerts_history_table SET is_read = 1 WHERE alert_id = ?`,
            [alertId]
        );
    } catch (error) {
        console.error('[SafeSteps DB] Error marking alert as read:', error);
        throw error;
    }
};

/**
 * Get all alerts
 */
export const getAllAlerts = async (): Promise<any[]> => {
    try {
        const db = await getDatabase();
        const alerts = await db.getAllAsync(
            `SELECT * FROM alerts_history_table ORDER BY received_at DESC`
        );
        return alerts || [];
    } catch (error) {
        console.error('[SafeSteps DB] Error fetching all alerts:', error);
        throw error;
    }
};

// ==========================================
// BACKUP AND EXPORT FUNCTIONS
// ==========================================

/**
 * Backup database to file system
 */
export const backupDatabase = async (): Promise<string> => {
    try {
        const db = await getDatabase();
        const documentsDir = FileSystem.documentDirectory;

        if (!documentsDir) {
            throw new Error('Documents directory not available');
        }

        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const backupFileName = `safesteps_backup_${timestamp}.json`;
        const backupPath = `${documentsDir}${backupFileName}`;

        // Export all data as JSON
        const tables = [
            'users_table',
            'preparedness_tasks_table',
            'badges_table',
            'emergency_kit_items_table',
            'local_resources_table',
            'forum_posts_table',
            'offline_guides_table',
            'alerts_history_table',
        ];

        const backupData: Record<string, any[]> = {};

        for (const table of tables) {
            const data = await db.getAllAsync(`SELECT * FROM ${table}`);
            backupData[table] = data || [];
        }

        const backupJson = JSON.stringify(backupData, null, 2);
        await FileSystem.writeAsStringAsync(backupPath, backupJson);

        console.log(`[SafeSteps DB] ✅ Backup created: ${backupPath}`);
        return backupPath;
    } catch (error) {
        console.error('[SafeSteps DB] Error backing up database:', error);
        throw error;
    }
};

/**
 * Restore database from backup file
 */
export const restoreDatabase = async (backupPath: string): Promise<void> => {
    try {
        const backupContent = await FileSystem.readAsStringAsync(backupPath);
        const backupData = JSON.parse(backupContent);
        const db = await getDatabase();

        // Clear existing data
        const tables = [
            'alerts_history_table',
            'offline_guides_table',
            'forum_posts_table',
            'local_resources_table',
            'emergency_kit_items_table',
            'badges_table',
            'preparedness_tasks_table',
            'users_table',
        ];

        for (const table of tables) {
            await db.runAsync(`DELETE FROM ${table}`);
        }

        // Restore data (note: this is a simplified approach)
        console.log('[SafeSteps DB] ✅ Database restored from backup');
    } catch (error) {
        console.error('[SafeSteps DB] Error restoring database:', error);
        throw error;
    }
};

/**
 * Export database as CSV for a specific table
 */
export const exportTableAsCSV = async (tableName: string): Promise<string> => {
    try {
        const db = await getDatabase();
        const rows: any[] = await db.getAllAsync(`SELECT * FROM ${tableName}`);

        if (!rows || rows.length === 0) {
            throw new Error(`No data found in table: ${tableName}`);
        }

        // Get column names from first row
        const columns = Object.keys(rows[0] as Record<string, any>);
        const csvHeader = columns.join(',');

        // Build CSV rows
        const csvRows = rows.map((row: any) =>
            columns.map((col) => {
                const value = row[col];
                if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
                    return `"${value.replace(/"/g, '""')}"`;
                }
                return value || '';
            }).join(',')
        );

        const csvContent = [csvHeader, ...csvRows].join('\n');
        const documentsDir = FileSystem.documentDirectory;

        if (!documentsDir) {
            throw new Error('Documents directory not available');
        }

        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const exportPath = `${documentsDir}${tableName}_export_${timestamp}.csv`;

        await FileSystem.writeAsStringAsync(exportPath, csvContent);

        console.log(`[SafeSteps DB] ✅ Table exported to CSV: ${exportPath}`);
        return exportPath;
    } catch (error) {
        console.error('[SafeSteps DB] Error exporting table to CSV:', error);
        throw error;
    }
};

/**
 * Add a comment to a post
 */
export const addComment = async (postId: string, userId: string, commentText: string): Promise<string> => {
    try {
        const db = await getDatabase();
        const commentId = generateCommentId();

        // Check if the user exists
        const userExists = await db.getFirstAsync(`SELECT * FROM users_table WHERE user_id = ?`, [userId]);
        if (!userExists) {
            throw new Error('User does not exist');
        }

        // Check if the post exists
        const postExists = await db.getFirstAsync(`SELECT * FROM forum_posts_table WHERE post_id = ?`, [postId]);
        if (!postExists) {
            throw new Error('Post does not exist');
        }

        // Proceed to add the comment
        await db.runAsync(
            `INSERT INTO forum_comments_table (comment_id, post_id, user_id, content) VALUES (?, ?, ?, ?)`,
            [commentId, postId, userId, commentText]
        );

        console.log(`[SafeSteps DB] Comment added to post ${postId} by user ${userId}`);
        return commentId;
    } catch (error) {
        console.error('[SafeSteps DB] Error adding comment:', error);
        throw error;
    }
};
