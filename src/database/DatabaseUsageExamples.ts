/**
 * SafeSteps - Database Usage Examples
 * This file demonstrates how to use all database functions
 * in your React Native application
 */

import {
    // Database initialization
    initializeDatabase,
    closeDatabase,
    resetDatabase,
    getDatabaseStats,
    testDatabaseConnection,
} from './DatabaseInit';

import {
    // User functions
    createUser,
    getUser,
    getAllUsers,
    updatePreparednessLevel,
    updateUserPoints,
    deleteUser,

    // Task functions
    createTask,
    getUserTasks,
    getCompletedTasks,
    getTasksByCategory,
    completeTask,
    deleteTask,

    // Badge functions
    awardBadge,
    getUserBadges,

    // Emergency kit functions
    addKitItem,
    markItemAcquired,
    getUserKit,
    getEssentialItemsChecklist,
    deleteKitItem,

    // Resource functions
    addResource,
    getResourcesByType,
    getAllResources,

    // Forum functions
    createPost,
    getAllPosts,
    likePost,
    deletePost,

    // Guide functions
    addGuide,
    getGuidesByType,
    getAllGuides,

    // Alert functions
    addAlert,
    getUnreadAlerts,
    markAlertAsRead,
    getAllAlerts,

    // Backup/Export functions
    backupDatabase,
    restoreDatabase,
    exportTableAsCSV,
} from './DatabaseHelpers';

// ==========================================
// EXAMPLE: Complete App Initialization Flow
// ==========================================

export const initializeApp = async () => {
    try {
        console.log('🚀 Initializing SafeSteps app...');

        // 1. Initialize database
        await initializeDatabase();

        // 2. Test connection
        const isConnected = await testDatabaseConnection();
        if (!isConnected) {
            throw new Error('Database connection failed');
        }

        // 3. Get statistics
        const stats = await getDatabaseStats();
        console.log('📊 Database Stats:', stats);

        console.log('✅ App initialization complete');
        return true;
    } catch (error) {
        console.error('❌ App initialization failed:', error);
        return false;
    }
};

// ==========================================
// EXAMPLE: User Onboarding Flow
// ==========================================

export const userOnboarding = async (username: string, email: string) => {
    try {
        console.log(`\n👤 User Onboarding: ${username}`);

        // 1. Create user
        const userId = await createUser(username, email);
        console.log(`✅ User created: ${userId}`);

        // 2. Create initial tasks
        const task1 = await createTask(
            userId,
            'Create Emergency Kit',
            'Gather essential supplies for emergencies',
            'general',
            25
        );

        const task2 = await createTask(
            userId,
            'Develop Evacuation Plan',
            'Create a family evacuation plan',
            'general',
            30
        );

        const task3 = await createTask(
            userId,
            'Learn CPR',
            'Take a CPR certification course',
            'general',
            50
        );

        console.log(`✅ Created ${3} initial tasks`);

        // 3. Add emergency kit items
        await addKitItem(userId, 'Drinking Water', 'water', true, 3, '2025-06-30');
        await addKitItem(userId, 'First Aid Kit', 'medical', true, 1);
        await addKitItem(userId, 'Flashlight', 'tools', true, 1);
        await addKitItem(userId, 'Portable Radio', 'tools', true, 1);
        await addKitItem(userId, 'Important Documents', 'documents', true, 1);

        console.log(`✅ Created emergency kit items`);

        return userId;
    } catch (error) {
        console.error('❌ User onboarding failed:', error);
        throw error;
    }
};

// ==========================================
// EXAMPLE: Task Completion & Rewards Flow
// ==========================================

export const completeTaskWithRewards = async (userId: string, taskId: string) => {
    try {
        console.log(`\n🎯 Completing task: ${taskId}`);

        // 1. Complete task (awards points)
        const pointsAwarded = await completeTask(taskId);
        console.log(`✅ Task completed! Points awarded: ${pointsAwarded}`);

        // 2. Get updated user info
        const user = await getUser(userId);
        console.log(`📊 User points: ${user?.total_points}`);

        // 3. Check if badge should be awarded
        const completedTasks = await getCompletedTasks(userId);
        if (completedTasks.length === 5) {
            const badgeId = await awardBadge(
                userId,
                'Task Master',
                'assets/badges/task_master.png',
                'Complete 5 tasks'
            );
            console.log(`🏆 Badge awarded: Task Master`);
        }

        return { pointsAwarded, totalPoints: user?.total_points };
    } catch (error) {
        console.error('❌ Task completion failed:', error);
        throw error;
    }
};

// ==========================================
// EXAMPLE: Emergency Kit Tracking
// ==========================================

export const trackEmergencyKit = async (userId: string) => {
    try {
        console.log(`\n📦 Emergency Kit Tracking for user: ${userId}`);

        // 1. Get essential items checklist
        const essentialItems = await getEssentialItemsChecklist(userId);
        const acquiredItems = essentialItems.filter((item: any) => item.user_has_item);

        const completionPercentage = Math.round(
            (acquiredItems.length / essentialItems.length) * 100
        );

        console.log(`📋 Kit Status: ${acquiredItems.length}/${essentialItems.length} items (${completionPercentage}%)`);

        // 2. List missing items
        const missingItems = essentialItems.filter((item: any) => !item.user_has_item);
        if (missingItems.length > 0) {
            console.log('❌ Missing items:');
            missingItems.forEach((item: any) => {
                console.log(`   - ${item.item_name}`);
            });
        }

        // 3. Update preparedness level
        await updatePreparednessLevel(userId, completionPercentage);
        console.log(`✅ Preparedness level updated to ${completionPercentage}%`);

        return {
            total: essentialItems.length,
            acquired: acquiredItems.length,
            percentage: completionPercentage,
            missing: missingItems,
        };
    } catch (error) {
        console.error('❌ Emergency kit tracking failed:', error);
        throw error;
    }
};

// ==========================================
// EXAMPLE: Community Forum Activity
// ==========================================

export const forumActivity = async (userId: string) => {
    try {
        console.log(`\n💬 Community Forum Activity`);

        // 1. Create a post
        const postId = await createPost(
            userId,
            'Tips for Home Disaster Preparedness',
            'Here are some practical steps everyone should take...'
        );
        console.log(`✅ Post created: ${postId}`);

        // 2. Get all posts
        const allPosts = await getAllPosts();
        console.log(`📊 Total posts in forum: ${allPosts.length}`);

        // 3. Like a post
        const likeCount = await likePost(postId);
        console.log(`👍 Post likes: ${likeCount}`);

        return { postId, totalPosts: allPosts.length };
    } catch (error) {
        console.error('❌ Forum activity failed:', error);
        throw error;
    }
};

// ==========================================
// EXAMPLE: Disaster Information & Alerts
// ==========================================

export const handleDisasterAlert = async () => {
    try {
        console.log(`\n⚠️  Handling Disaster Alert`);

        // 1. Add critical alert
        const alertId = await addAlert(
            'Severe Weather Warning',
            'A tornado warning has been issued for your area. Seek shelter immediately.',
            'critical'
        );
        console.log(`✅ Critical alert issued: ${alertId}`);

        // 2. Get relevant guides
        const guides = await getGuidesByType('general');
        console.log(`📚 Available guides: ${guides.length}`);

        // 3. Get nearby shelters
        const shelters = await getResourcesByType('shelter');
        console.log(`🏠 Nearby shelters: ${shelters.length}`);
        shelters.slice(0, 3).forEach((shelter: any) => {
            console.log(`   - ${shelter.resource_name} at ${shelter.location_address}`);
        });

        // 4. Get all alerts
        const allAlerts = await getAllAlerts();
        console.log(`📋 Total alerts in history: ${allAlerts.length}`);

        return { alertId, guidesAvailable: guides.length, sheltersNearby: shelters.length };
    } catch (error) {
        console.error('❌ Alert handling failed:', error);
        throw error;
    }
};

// ==========================================
// EXAMPLE: Data Backup & Export
// ==========================================

export const backupUserData = async () => {
    try {
        console.log(`\n💾 Backing up SafeSteps Data`);

        // 1. Backup entire database
        const backupPath = await backupDatabase();
        console.log(`✅ Full backup created: ${backupPath}`);

        // 2. Export specific tables
        const tasksExport = await exportTableAsCSV('preparedness_tasks_table');
        console.log(`✅ Tasks exported to CSV: ${tasksExport}`);

        const alertsExport = await exportTableAsCSV('alerts_history_table');
        console.log(`✅ Alerts exported to CSV: ${alertsExport}`);

        return { backupPath, tasksExport, alertsExport };
    } catch (error) {
        console.error('❌ Backup failed:', error);
        throw error;
    }
};

// ==========================================
// EXAMPLE: Complete User Profile Setup
// ==========================================

export const setupCompleteProfile = async () => {
    try {
        console.log('\n🎯 Setting up complete user profile...');

        // 1. Create user
        const userId = await userOnboarding('jane_doe', 'jane@example.com');

        // 2. Add local resources
        await addResource(
            'Emergency Medical Center',
            'hospital',
            '456 Health Ave, City, State',
            '911',
            40.7580,
            -73.9855,
            'https://emc.example.com'
        );

        await addResource(
            'Community Shelter',
            'shelter',
            '789 Safety St, City, State',
            '555-1234',
            40.7489,
            -73.9680
        );

        // 3. Add guides
        await addGuide(
            'Earthquake Safety Guide',
            '# Before an Earthquake\n- Secure heavy furniture\n- Know safe spots in your home\n\n# During an Earthquake\n- Drop, cover, and hold on\n- Stay away from windows\n\n# After an Earthquake\n- Check for injuries\n- Inspect home for damage',
            'earthquake'
        );

        // 4. Complete initial tasks
        const tasks = await getUserTasks(userId);
        for (const task of tasks.slice(0, 2)) {
            await completeTask(task.task_id);
        }

        // 5. Get final stats
        const stats = await getDatabaseStats();

        console.log('✅ Profile setup complete!');
        console.log('📊 Final Statistics:', stats);

        return { userId, stats };
    } catch (error) {
        console.error('❌ Profile setup failed:', error);
        throw error;
    }
};

// ==========================================
// EXAMPLE: App Cleanup & Shutdown
// ==========================================

export const shutdownApp = async () => {
    try {
        console.log('\n🛑 Shutting down SafeSteps app...');

        // 1. Final backup
        const backupPath = await backupDatabase();
        console.log(`✅ Final backup created: ${backupPath}`);

        // 2. Get final statistics
        const stats = await getDatabaseStats();
        console.log('📊 Final database stats:', stats);

        // 3. Close database
        await closeDatabase();
        console.log('✅ Database closed successfully');

        console.log('✅ App shutdown complete');
    } catch (error) {
        console.error('❌ App shutdown failed:', error);
        throw error;
    }
};

// ==========================================
// EXAMPLE: Error Recovery & Reset
// ==========================================

export const emergencyReset = async () => {
    try {
        console.log('\n⚠️  EMERGENCY DATABASE RESET');
        console.log('This will delete all data. Backing up first...');

        // 1. Backup before reset
        const backupPath = await backupDatabase();
        console.log(`✅ Backup created at: ${backupPath}`);

        // 2. Reset database
        console.log('🔄 Resetting database...');
        await resetDatabase();
        console.log('✅ Database reset complete');

        // 3. Reinitialize
        await initializeDatabase();
        console.log('✅ Database reinitialized');

        return { backupPath };
    } catch (error) {
        console.error('❌ Emergency reset failed:', error);
        throw error;
    }
};

export default {
    initializeApp,
    userOnboarding,
    completeTaskWithRewards,
    trackEmergencyKit,
    forumActivity,
    handleDisasterAlert,
    backupUserData,
    setupCompleteProfile,
    shutdownApp,
    emergencyReset,
};
