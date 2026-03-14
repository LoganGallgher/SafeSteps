import * as SQLite from 'expo-sqlite';
import { Asset } from 'expo-asset';

const DB_NAME = 'safesteps.db';

let db: SQLite.SQLiteDatabase | null = null;
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;
let initPromise: Promise<void> | null = null;
let isInitialized = false;

/**
 * Get or create database instance
 * @returns SQLiteDatabase instance
 */
export const getDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
    if (db) {
        return db;
    }

    if (dbPromise) {
        return dbPromise;
    }

    try {
        dbPromise = SQLite.openDatabaseAsync(DB_NAME);
        db = await dbPromise;
        dbPromise = null;
        console.log('[SafeSteps DB] Database opened successfully:', DB_NAME);
        return db;
    } catch (error) {
        dbPromise = null;
        console.error('[SafeSteps DB] Failed to open database:', error);
        throw new Error(`Failed to initialize database: ${error}`);
    }
};

/**
 * Initialize database with schema
 * Creates all necessary tables if they don't exist
 */
export const initializeDatabase = async (): Promise<void> => {
    if (isInitialized) {
        return;
    }
    if (initPromise) {
        return initPromise;
    }

    initPromise = (async () => {
        try {
            const database = await getDatabase();
            console.log('[SafeSteps DB] Initializing database schema...');

            // Enable foreign keys
            await database.execAsync('PRAGMA foreign_keys = ON;');
            console.log('[SafeSteps DB] Foreign keys enabled');

            // Drop existing guides and alerts tables to ensure clean schema
            await database.execAsync('DROP TABLE IF EXISTS alerts_history_table;');
            await database.execAsync('DROP TABLE IF EXISTS offline_guides_table;');
            console.log('[SafeSteps DB] Dropped old guides and alerts tables');

            // Create users_table
            await database.execAsync(`
      CREATE TABLE IF NOT EXISTS users_table (
        user_id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        total_points INTEGER DEFAULT 0,
        preparedness_level INTEGER DEFAULT 0 CHECK (preparedness_level >= 0 AND preparedness_level <= 100)
      );
    `);
            console.log('[SafeSteps DB] users_table created');

            // Ensure a default user exists
            await database.runAsync(
                `INSERT OR IGNORE INTO users_table (user_id, username, email)
                                 VALUES (?, ?, ?)`
                , ['default_user', 'Default User', 'default@safesteps.local']
            );

            // Create preparedness_tasks_table
            await database.execAsync(`
      CREATE TABLE IF NOT EXISTS preparedness_tasks_table (
        task_id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        task_name TEXT NOT NULL,
        task_description TEXT,
        category TEXT CHECK (category IN ('flood', 'earthquake', 'hurricane', 'fire', 'general')),
        points_reward INTEGER DEFAULT 10,
        is_completed BOOLEAN DEFAULT 0,
        completed_date TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users_table(user_id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON preparedness_tasks_table(user_id);
      CREATE INDEX IF NOT EXISTS idx_tasks_category ON preparedness_tasks_table(category);
      CREATE INDEX IF NOT EXISTS idx_tasks_completed ON preparedness_tasks_table(is_completed);
    `);
            console.log('[SafeSteps DB] preparedness_tasks_table created');

            // Create badges_table
            await database.execAsync(`DROP TABLE IF EXISTS badges_table;`);
            await database.execAsync(`
      CREATE TABLE IF NOT EXISTS badges_table (
        badge_id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        badge_name TEXT NOT NULL,
        badge_icon_path TEXT,
        unlock_condition TEXT,
        earned_date TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users_table(user_id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_badges_user_id ON badges_table(user_id);
    `);
            console.log('[SafeSteps DB] badges_table created');

            // Create emergency_kit_items_table
            await database.execAsync(`
      CREATE TABLE IF NOT EXISTS emergency_kit_items_table (
        item_id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        item_name TEXT NOT NULL,
        item_category TEXT CHECK (item_category IN ('food', 'medical', 'tools', 'documents', 'water', 'shelter')),
        is_essential BOOLEAN DEFAULT 1,
        user_has_item BOOLEAN DEFAULT 0,
        icon_path TEXT,
        quantity INTEGER DEFAULT 0,
        expiry_date TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users_table(user_id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_kit_user_id ON emergency_kit_items_table(user_id);
      CREATE INDEX IF NOT EXISTS idx_kit_category ON emergency_kit_items_table(item_category);
      CREATE INDEX IF NOT EXISTS idx_kit_essential ON emergency_kit_items_table(is_essential);
    `);
            console.log('[SafeSteps DB] emergency_kit_items_table created');

            // Create local_resources_table (drop to ensure expanded resource types)
            await database.execAsync(`DROP TABLE IF EXISTS local_resources_table;`);
            await database.execAsync(`
      CREATE TABLE IF NOT EXISTS local_resources_table (
        resource_id TEXT PRIMARY KEY,
        resource_name TEXT NOT NULL,
        resource_type TEXT CHECK (resource_type IN (
          'hospital',
          'shelter',
          'fire_station',
          'police',
          'water_station',
          'evacuation_center',
          'school'
        )),
        location_address TEXT,
        phone_number TEXT,
        latitude REAL,
        longitude REAL,
        website TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_resources_type ON local_resources_table(resource_type);
      CREATE INDEX IF NOT EXISTS idx_resources_location ON local_resources_table(latitude, longitude);
    `);
            console.log('[SafeSteps DB] local_resources_table created');

            // Create local_resource_details_table
            await database.execAsync(`
      CREATE TABLE IF NOT EXISTS local_resource_details_table (
        resource_id TEXT PRIMARY KEY,
        hours TEXT,
        services_json TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (resource_id) REFERENCES local_resources_table(resource_id) ON DELETE CASCADE
      );
    `);
            console.log('[SafeSteps DB] local_resource_details_table created');

            // Create forum_posts_table
            await database.execAsync(`
      CREATE TABLE IF NOT EXISTS forum_posts_table (
        post_id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        likes_count INTEGER DEFAULT 0,
        is_deleted BOOLEAN DEFAULT 0,
        FOREIGN KEY (user_id) REFERENCES users_table(user_id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_posts_user_id ON forum_posts_table(user_id);
      CREATE INDEX IF NOT EXISTS idx_posts_created_at ON forum_posts_table(created_at);
      CREATE INDEX IF NOT EXISTS idx_posts_deleted ON forum_posts_table(is_deleted);
    `);
            console.log('[SafeSteps DB] forum_posts_table created');

            // Ensure forum_posts_table has category and author_name columns
            try {
                await database.execAsync(`ALTER TABLE forum_posts_table ADD COLUMN category TEXT;`);
            } catch {
                // Column already exists
            }
            try {
                await database.execAsync(`ALTER TABLE forum_posts_table ADD COLUMN author_name TEXT;`);
            } catch {
                // Column already exists
            }

            // Create forum_comments_table
            await database.execAsync(`
      CREATE TABLE IF NOT EXISTS forum_comments_table (
        comment_id TEXT PRIMARY KEY,
        post_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        author_name TEXT,
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (post_id) REFERENCES forum_posts_table(post_id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users_table(user_id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_comments_post_id ON forum_comments_table(post_id);
      CREATE INDEX IF NOT EXISTS idx_comments_user_id ON forum_comments_table(user_id);
    `);
            console.log('[SafeSteps DB] forum_comments_table created');

            // Create forum_likes_table to track likes per user per post
            await database.execAsync(`
      CREATE TABLE IF NOT EXISTS forum_likes_table (
        like_id TEXT PRIMARY KEY,
        post_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(post_id, user_id),
        FOREIGN KEY (post_id) REFERENCES forum_posts_table(post_id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users_table(user_id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_likes_post_id ON forum_likes_table(post_id);
      CREATE INDEX IF NOT EXISTS idx_likes_user_id ON forum_likes_table(user_id);
    `);
            console.log('[SafeSteps DB] forum_likes_table created');

            // Create offline_guides_table (drop to ensure correct schema)
            await database.execAsync(`DROP TABLE IF EXISTS offline_guides_table;`);
            await database.execAsync(`
      CREATE TABLE IF NOT EXISTS offline_guides_table (
        guide_id TEXT PRIMARY KEY,
        guide_title TEXT NOT NULL,
        guide_content TEXT NOT NULL,
        category TEXT CHECK (category IN ('Flood', 'Earthquake', 'Hurricane', 'Fire', 'FirstAid', 'General')),
        read_time INTEGER DEFAULT 5,
        icon TEXT DEFAULT 'info',
        preview TEXT,
        is_bookmarked INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_guides_category ON offline_guides_table(category);
      CREATE INDEX IF NOT EXISTS idx_guides_bookmarked ON offline_guides_table(is_bookmarked);
    `);
            console.log('[SafeSteps DB] offline_guides_table created');

            // Create alerts_history_table (drop to ensure correct schema)
            await database.execAsync(`DROP TABLE IF EXISTS alerts_history_table;`);
            await database.execAsync(`
      CREATE TABLE IF NOT EXISTS alerts_history_table (
        alert_id TEXT PRIMARY KEY,
        alert_title TEXT NOT NULL,
        alert_message TEXT NOT NULL,
        alert_type TEXT CHECK (alert_type IN ('Critical', 'Warning', 'Info')),
        icon TEXT DEFAULT 'warning',
        color TEXT DEFAULT '#FF9500',
        action_text TEXT,
        action_guide_id TEXT,
        received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        is_read INTEGER DEFAULT 0,
        FOREIGN KEY (action_guide_id) REFERENCES offline_guides_table(guide_id) ON DELETE SET NULL
      );
      CREATE INDEX IF NOT EXISTS idx_alerts_type ON alerts_history_table(alert_type);
      CREATE INDEX IF NOT EXISTS idx_alerts_read ON alerts_history_table(is_read);
      CREATE INDEX IF NOT EXISTS idx_alerts_received_at ON alerts_history_table(received_at);
    `);
            console.log('[SafeSteps DB] alerts_history_table created');

            // Legacy tables for backward compatibility
            await database.execAsync(`
            CREATE TABLE IF NOT EXISTS user_stats (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                points_earned INTEGER DEFAULT 0,
                source TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
            await database.execAsync(`
            CREATE TABLE IF NOT EXISTS badges (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                description TEXT,
                progress INTEGER DEFAULT 0,
                max_progress INTEGER DEFAULT 0,
                icon TEXT,
                color TEXT,
                unlocked BOOLEAN DEFAULT 0,
                unlocked_at TIMESTAMP
            );
        `);
            await database.execAsync(`
            CREATE TABLE IF NOT EXISTS preparedness_tasks (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                description TEXT,
                category TEXT,
                points INTEGER DEFAULT 0,
                completed BOOLEAN DEFAULT 0,
                completed_date TIMESTAMP
            );
        `);
            await database.execAsync(`
            CREATE TABLE IF NOT EXISTS emergency_kit (
                id TEXT PRIMARY KEY,
                items TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
            console.log('[SafeSteps DB] legacy tables created');

            // Seed legacy badges definitions
            await database.runAsync(
                `INSERT OR IGNORE INTO badges (id, name, description, max_progress, icon, color)
                         VALUES (?, ?, ?, ?, ?, ?)`,
                ['first_step', 'First Step', 'Complete 1 task', 1, 'emoji-events', '#34C759']
            );
            await database.runAsync(
                `INSERT OR IGNORE INTO badges (id, name, description, max_progress, icon, color)
                         VALUES (?, ?, ?, ?, ?, ?)`,
                ['task_master', 'Task Master', 'Complete 5 tasks', 5, 'military-tech', '#f59e0b']
            );
            await database.runAsync(
                `INSERT OR IGNORE INTO badges (id, name, description, max_progress, icon, color)
                         VALUES (?, ?, ?, ?, ?, ?)`,
                ['disaster_expert', 'Disaster Expert', 'Complete 10 tasks', 10, 'workspace-premium', '#06b6d4']
            );

            console.log('[SafeSteps DB] ✅ Database schema initialized successfully');
            isInitialized = true;
        } catch (error) {
            console.error('[SafeSteps DB] ❌ Error initializing database:', error);
            throw new Error(`Failed to initialize database schema: ${error}`);
        }
    })();

    try {
        await initPromise;
    } catch (error) {
        initPromise = null;
        throw error;
    }
};

/**
 * Ensure database is initialized and ready
 * @returns SQLiteDatabase instance
 */
export const ensureDatabaseReady = async (): Promise<SQLite.SQLiteDatabase> => {
    await initializeDatabase();
    return getDatabase();
};

/**
 * Close database connection safely
 */
export const closeDatabase = async (): Promise<void> => {
    try {
        if (db) {
            await db.closeAsync();
            db = null;
            dbPromise = null;
            console.log('[SafeSteps DB] Database closed successfully');
        }
    } catch (error) {
        console.error('[SafeSteps DB] Error closing database:', error);
    }
};

/**
 * Reset database - clears all data
 * WARNING: This is destructive and cannot be undone
 */
export const resetDatabase = async (): Promise<void> => {
    try {
        const database = await getDatabase();
        console.log('[SafeSteps DB] ⚠️  Resetting database...');

        const tablesToDrop = [
            'alerts_history_table',
            'offline_guides_table',
            'forum_comments_table',
            'forum_posts_table',
            'local_resource_details_table',
            'local_resources_table',
            'emergency_kit_items_table',
            'badges_table',
            'preparedness_tasks_table',
            'users_table',
            'user_stats',
            'badges',
            'preparedness_tasks',
            'emergency_kit',
        ];

        for (const table of tablesToDrop) {
            await database.execAsync(`DROP TABLE IF EXISTS ${table};`);
            console.log(`[SafeSteps DB] Dropped table: ${table}`);
        }

        // Reinitialize database with fresh schema
        isInitialized = false;
        initPromise = null;
        await initializeDatabase();
        console.log('[SafeSteps DB] ✅ Database reset completed');
    } catch (error) {
        console.error('[SafeSteps DB] ❌ Error resetting database:', error);
        throw new Error(`Failed to reset database: ${error}`);
    }
};

/**
 * Get database statistics
 */
export const getDatabaseStats = async (): Promise<{
    usersCount: number;
    tasksCount: number;
    badgesCount: number;
    kitItemsCount: number;
    resourcesCount: number;
    postsCount: number;
    guidesCount: number;
    alertsCount: number;
}> => {
    try {
        const database = await getDatabase();

        const stats = await database.getAllAsync<{
            usersCount: number;
            tasksCount: number;
            badgesCount: number;
            kitItemsCount: number;
            resourcesCount: number;
            postsCount: number;
            guidesCount: number;
            alertsCount: number;
        }>(`
      SELECT
        (SELECT COUNT(*) FROM users_table) as usersCount,
        (SELECT COUNT(*) FROM preparedness_tasks_table) as tasksCount,
        (SELECT COUNT(*) FROM badges_table) as badgesCount,
        (SELECT COUNT(*) FROM emergency_kit_items_table) as kitItemsCount,
        (SELECT COUNT(*) FROM local_resources_table) as resourcesCount,
        (SELECT COUNT(*) FROM forum_posts_table) as postsCount,
        (SELECT COUNT(*) FROM offline_guides_table) as guidesCount,
        (SELECT COUNT(*) FROM alerts_history_table) as alertsCount;
    `);

        return stats[0] || {
            usersCount: 0,
            tasksCount: 0,
            badgesCount: 0,
            kitItemsCount: 0,
            resourcesCount: 0,
            postsCount: 0,
            guidesCount: 0,
            alertsCount: 0,
        };
    } catch (error) {
        console.error('[SafeSteps DB] Error fetching database stats:', error);
        throw error;
    }
};

/**
 * Test database connection
 */
export const testDatabaseConnection = async (): Promise<boolean> => {
    try {
        const database = await getDatabase();
        const result = await database.getFirstAsync<{ '1': number }>('SELECT 1 as result;');
        console.log('[SafeSteps DB] ✅ Database connection test passed');
        return true;
    } catch (error) {
        console.error('[SafeSteps DB] ❌ Database connection test failed:', error);
        return false;
    }
};
