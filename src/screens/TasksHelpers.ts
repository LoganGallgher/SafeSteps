/**
 * Tasks Helper Functions
 * Database operations, rewards system, and task management
 */

import { ensureDatabaseReady } from '../database/DatabaseInit';

/**
 * Wait for database to be ready
 */
async function waitForDatabase(): Promise<any> {
    return ensureDatabaseReady();
}

export type TaskCategory = 'flood' | 'earthquake' | 'hurricane' | 'fire' | 'general';

export interface Task {
    id: string;
    name: string;
    description: string;
    category: TaskCategory;
    points: number;
    completed: boolean;
    completedAt?: string;
    steps?: string[];
    estimatedTime?: number;
}

export interface EmergencyKitItem {
    id: string;
    name: string;
    description: string;
    icon: string;
    essential: boolean;
    points: number;
    selected: boolean;
}

/**
 * Sample tasks data
 */
export const SAMPLE_TASKS: Task[] = [
    {
        id: 'task_1',
        name: 'Build Emergency Kit',
        description: 'Gather essential supplies for emergencies',
        category: 'general',
        points: 20,
        completed: false,
        estimatedTime: 60,
        steps: [
            'Gather water (1 gallon per person per day)',
            'Add non-perishable food',
            'Include first aid kit',
            'Add flashlight and batteries',
            'Include important documents',
        ],
    },
    {
        id: 'task_2',
        name: 'Create Family Evacuation Plan',
        description: 'Develop a family evacuation plan with meeting points',
        category: 'general',
        points: 25,
        completed: false,
        estimatedTime: 45,
        steps: [
            'Identify two evacuation routes from home',
            'Choose an out-of-state contact person',
            'Establish meeting point outside home',
            'Create meeting point outside your neighborhood',
            'Share plan with all family members',
        ],
    },
    {
        id: 'task_3',
        name: 'Prepare Important Documents',
        description: 'Organize and store important documents safely',
        category: 'general',
        points: 15,
        completed: false,
        estimatedTime: 30,
        steps: [
            'Gather insurance policies',
            'Collect birth certificates',
            'Organize medical records',
            'Store in waterproof container',
            'Keep digital backups',
        ],
    },
    {
        id: 'task_4',
        name: 'Learn CPR Basics',
        description: 'Complete CPR training course',
        category: 'general',
        points: 30,
        completed: false,
        estimatedTime: 120,
        steps: [
            'Find local CPR training class',
            'Register for course',
            'Attend training session',
            'Complete certification exam',
            'Keep certification current',
        ],
    },
    {
        id: 'task_5',
        name: 'Identify Safe Rooms',
        description: 'Identify safe rooms in your home for different disasters',
        category: 'general',
        points: 10,
        completed: false,
        estimatedTime: 20,
        steps: [
            'Identify basement or interior room',
            'Check for windows and exits',
            'Stock with emergency supplies',
            'Practice reaching safe room',
            'Brief family on location',
        ],
    },
    {
        id: 'task_6',
        name: 'Store Emergency Contacts',
        description: 'Create and distribute emergency contact list',
        category: 'general',
        points: 10,
        completed: false,
        estimatedTime: 15,
        steps: [
            'Compile family phone numbers',
            'Add local emergency services',
            'Include out-of-area contact',
            'Print and distribute copies',
            'Store digital copies',
        ],
    },
    {
        id: 'task_7',
        name: 'Prepare Go-Bag',
        description: 'Create portable emergency kit ready to grab',
        category: 'general',
        points: 20,
        completed: false,
        estimatedTime: 40,
        steps: [
            'Get backpack or duffel bag',
            'Add change of clothes',
            'Include medications and toiletries',
            'Add phone charger and cash',
            'Keep in accessible location',
        ],
    },
    {
        id: 'task_8',
        name: 'Take Safety Course',
        description: 'Complete community disaster safety training',
        category: 'general',
        points: 35,
        completed: false,
        estimatedTime: 180,
        steps: [
            'Find local safety course',
            'Register for training',
            'Attend all sessions',
            'Complete final assessment',
            'Earn certification',
        ],
    },
    {
        id: 'task_9',
        name: 'Flood Safety Preparation',
        description: 'Learn and prepare for flood risks',
        category: 'flood',
        points: 25,
        completed: false,
        estimatedTime: 50,
        steps: [
            'Know flood risk zone',
            'Install window well covers',
            'Seal basement cracks',
            'Stock sandbags',
            'Create drainage plan',
        ],
    },
    {
        id: 'task_10',
        name: 'Earthquake Safety Plan',
        description: 'Prepare for earthquake emergencies',
        category: 'earthquake',
        points: 25,
        completed: false,
        estimatedTime: 50,
        steps: [
            'Identify drop, cover, hold on spot',
            'Secure heavy furniture to walls',
            'Stock earthquake kit',
            'Practice drop, cover, hold on',
            'Brief family on safety',
        ],
    },
];

/**
 * Sample emergency kit items
 */
export const EMERGENCY_KIT_ITEMS: EmergencyKitItem[] = [
    { id: 'item_1', name: 'Water', description: '1 gallon per person per day', icon: 'water-drop', essential: true, points: 5, selected: false },
    { id: 'item_2', name: 'Non-Perishable Food', description: '3-day supply', icon: 'restaurant', essential: true, points: 5, selected: false },
    { id: 'item_3', name: 'First Aid Kit', description: 'Bandages, medications, supplies', icon: 'health-and-safety', essential: true, points: 5, selected: false },
    { id: 'item_4', name: 'Flashlight', description: 'With extra batteries', icon: 'flashlight-on', essential: true, points: 5, selected: false },
    { id: 'item_5', name: 'Batteries', description: 'AA, AAA, and 9V sizes', icon: 'battery-charging-full', essential: true, points: 5, selected: false },
    { id: 'item_6', name: 'Radio', description: 'Hand-crank or battery powered', icon: 'radio', essential: true, points: 5, selected: false },
    { id: 'item_7', name: 'Whistle', description: 'For signaling help', icon: 'campaign', essential: false, points: 5, selected: false },
    { id: 'item_8', name: 'Dust Mask', description: 'N95 masks (box of 10)', icon: 'masks', essential: false, points: 5, selected: false },
    { id: 'item_9', name: 'Plastic Sheeting & Duct Tape', description: 'For shelter', icon: 'build', essential: false, points: 5, selected: false },
    { id: 'item_10', name: 'Moist Towelettes', description: 'For personal hygiene', icon: 'soap', essential: false, points: 5, selected: false },
    { id: 'item_11', name: 'Garbage Bags', description: 'Large, heavy-duty bags', icon: 'delete-outline', essential: false, points: 5, selected: false },
    { id: 'item_12', name: 'Wrench/Pliers', description: 'To turn off utilities', icon: 'construction', essential: false, points: 5, selected: false },
    { id: 'item_13', name: 'Manual Can Opener', description: 'Non-electric opener', icon: 'dinner-dining', essential: false, points: 5, selected: false },
    { id: 'item_14', name: 'Local Maps', description: 'For evacuation routes', icon: 'map', essential: false, points: 5, selected: false },
    { id: 'item_15', name: 'Cell Phone Charger', description: 'Portable battery bank', icon: 'battery-charging-full', essential: false, points: 5, selected: false },
];

/**
 * Get all tasks from database
 */
export async function getAllTasks(): Promise<Task[]> {
    try {
        const db = await waitForDatabase();
        if (!db) return SAMPLE_TASKS;

        const result = await (db as any).getAllAsync(
            `SELECT * FROM preparedness_tasks_table WHERE user_id = ? ORDER BY category, task_name`,
            ['default_user']
        );

        if (!result || result.length === 0) {
            // Seed sample tasks for default user
            for (const task of SAMPLE_TASKS) {
                await (db as any).runAsync(
                    `INSERT OR IGNORE INTO preparedness_tasks_table
                    (task_id, user_id, task_name, task_description, category, points_reward, is_completed)
                    VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [
                        task.id,
                        'default_user',
                        task.name,
                        task.description,
                        task.category,
                        task.points,
                        task.completed ? 1 : 0,
                    ]
                );
                await (db as any).runAsync(
                    `INSERT OR IGNORE INTO preparedness_tasks
                    (id, title, description, category, points, completed)
                    VALUES (?, ?, ?, ?, ?, ?)`,
                    [
                        task.id,
                        task.name,
                        task.description,
                        task.category,
                        task.points,
                        task.completed ? 1 : 0,
                    ]
                );
            }
            return SAMPLE_TASKS;
        }

        return result.map((task: any) => ({
            id: task.task_id,
            name: task.task_name,
            description: task.task_description,
            category: task.category,
            points: task.points_reward,
            completed: task.is_completed === 1,
            completedAt: task.completed_date,
            steps: SAMPLE_TASKS.find((t) => t.id === task.task_id)?.steps,
            estimatedTime: SAMPLE_TASKS.find((t) => t.id === task.task_id)?.estimatedTime,
        }));
    } catch (error) {
        console.error('[TasksHelpers] Error getting all tasks:', error);
        return SAMPLE_TASKS;
    }
}

/**
 * Get task by ID
 */
export async function getTaskById(taskId: string): Promise<Task | null> {
    try {
        const db = await waitForDatabase();
        if (!db) {
            return SAMPLE_TASKS.find((t) => t.id === taskId) || null;
        }

        const result = await (db as any).getFirstAsync(
            `SELECT * FROM preparedness_tasks_table WHERE task_id = ? AND user_id = ?`,
            [taskId, 'default_user']
        );

        if (!result) {
            return SAMPLE_TASKS.find((t) => t.id === taskId) || null;
        }

        return {
            id: result.task_id,
            name: result.task_name,
            description: result.task_description,
            category: result.category,
            points: result.points_reward,
            completed: result.is_completed === 1,
            completedAt: result.completed_date,
            steps: SAMPLE_TASKS.find((t) => t.id === result.task_id)?.steps,
            estimatedTime: SAMPLE_TASKS.find((t) => t.id === result.task_id)?.estimatedTime,
        };
    } catch (error) {
        console.error('[TasksHelpers] Error getting task:', error);
        return SAMPLE_TASKS.find((t) => t.id === taskId) || null;
    }
}

/**
 * Get tasks by category
 */
export async function getTasksByCategory(category: TaskCategory): Promise<Task[]> {
    try {
        const allTasks = await getAllTasks();
        return allTasks.filter((t) => t.category === category);
    } catch (error) {
        console.error('[TasksHelpers] Error filtering tasks:', error);
        return [];
    }
}

/**
 * Complete a task and award points
 */
export async function completeTask(taskId: string): Promise<boolean> {
    try {
        const db = await waitForDatabase();
        if (!db) return false;

        const task = await getTaskById(taskId);
        if (!task) return false;

        // Mark task as complete
        await (db as any).runAsync(
            `UPDATE preparedness_tasks_table SET is_completed = 1, completed_date = ? WHERE task_id = ?`,
            [new Date().toISOString(), taskId]
        );
        await (db as any).runAsync(
            `UPDATE preparedness_tasks SET completed = 1, completed_date = ? WHERE id = ?`,
            [new Date().toISOString(), taskId]
        );

        // Award points
        await awardPoints(taskId, task.points);

        // Check for badge unlocks
        await checkBadgeUnlock();

        return true;
    } catch (error) {
        console.error('[TasksHelpers] Error completing task:', error);
        return false;
    }
}

/**
 * Award points to user
 */
export async function awardPoints(source: string, points: number): Promise<boolean> {
    try {
        const db = await waitForDatabase();
        if (!db) return false;

        // Increment user points
        await (db as any).runAsync(
            `UPDATE users_table SET total_points = total_points + ? WHERE user_id = ?`,
            [points, 'default_user']
        );
        await (db as any).runAsync(
            `INSERT INTO user_stats (user_id, points_earned, source) VALUES (?, ?, ?)`,
            ['default_user', points, source]
        );

        return true;
    } catch (error) {
        console.error('[TasksHelpers] Error awarding points:', error);
        return false;
    }
}

/**
 * Check if any badges should be unlocked
 */
export async function checkBadgeUnlock(): Promise<boolean> {
    try {
        const { checkAndUnlockBadges } = await import('../helpers/BadgeHelpers');
        const unlockedBadges = await checkAndUnlockBadges('default_user');

        if (unlockedBadges.length > 0) {
            console.log('[TasksHelpers] Badges unlocked:', unlockedBadges);
        }

        return true;
    } catch (error) {
        console.error('[TasksHelpers] Error checking badge unlock:', error);
        return false;
    }
}

/**
 * Save emergency kit selection
 */
export async function saveEmergencyKit(items: EmergencyKitItem[]): Promise<boolean> {
    try {
        const db = await waitForDatabase();
        if (!db) return false;

        for (const item of items) {
            await (db as any).runAsync(
                `INSERT OR REPLACE INTO emergency_kit_items_table
                (item_id, user_id, item_name, is_essential, user_has_item, icon_path, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)`
                , [
                    item.id,
                    'default_user',
                    item.name,
                    item.essential ? 1 : 0,
                    item.selected ? 1 : 0,
                    item.icon,
                    new Date().toISOString(),
                ]
            );
        }

        const selectedItems = items.filter((i) => i.selected).map((i) => i.id);
        await (db as any).runAsync(
            `INSERT OR REPLACE INTO emergency_kit (id, items, created_at) VALUES (?, ?, ?)`,
            ['default_kit', JSON.stringify(selectedItems), new Date().toISOString()]
        );

        return true;
    } catch (error) {
        console.error('[TasksHelpers] Error saving emergency kit:', error);
        return false;
    }
}

/**
 * Get saved emergency kit
 */
export async function getSavedEmergencyKit(): Promise<EmergencyKitItem[]> {
    try {
        const db = await waitForDatabase();
        if (!db) return [];

        const rows = await (db as any).getAllAsync(
            `SELECT item_id, user_has_item FROM emergency_kit_items_table WHERE user_id = ?`,
            ['default_user']
        );

        if (!rows || rows.length === 0) return EMERGENCY_KIT_ITEMS;

        const selectedMap = new Map<string, boolean>(
            rows.map((r: any) => [r.item_id, r.user_has_item === 1])
        );

        return EMERGENCY_KIT_ITEMS.map((item) => ({
            ...item,
            selected: Boolean(selectedMap.get(item.id)),
        }));
    } catch (error) {
        console.error('[TasksHelpers] Error getting emergency kit:', error);
        return [];
    }
}

/**
 * Calculate emergency kit completion score
 */
export function calculateKitScore(items: EmergencyKitItem[]): { score: number; maxScore: number; percentage: number } {
    const selected = items.filter((i) => i.selected);
    const essentialSelected = selected.filter((i) => i.essential).length;
    const essentialTotal = items.filter((i) => i.essential).length;
    const optionalSelected = selected.filter((i) => !i.essential).length;

    // Minimum 50 points for all essentials
    let score = essentialSelected === essentialTotal ? 50 : (essentialSelected / essentialTotal) * 50;

    // Up to 50 bonus points for optional items (5 points each)
    const optionalTotal = items.filter((i) => !i.essential).length;
    const optionalBonus = (optionalSelected / optionalTotal) * 50;
    score += optionalBonus;

    return {
        score: Math.round(score),
        maxScore: 100,
        percentage: Math.round((score / 100) * 100),
    };
}
