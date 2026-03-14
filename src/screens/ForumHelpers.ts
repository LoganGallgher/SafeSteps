import { ensureDatabaseReady } from '../database/DatabaseInit';
import { generatePostId, generateCommentId } from '../utils/idGenerator';

export type ForumCategory = 'flood' | 'earthquake' | 'hurricane' | 'fire' | 'general';

export interface ForumPost {
    id: string;
    title: string;
    content: string;
    category: ForumCategory;
    authorName: string;
    authorId: string;
    createdAt: string;
    likes: number;
    comments: number;
}

export interface ForumComment {
    id: string;
    postId: string;
    authorName: string;
    authorId: string;
    content: string;
    createdAt: string;
}

const SAMPLE_POSTS: Array<Omit<ForumPost, 'comments'>> = [
    {
        id: 'post_1',
        title: 'Best practices for flood preparedness',
        content: 'Share your best tips for flood preparedness. Include supplies, evacuation planning, and home protection ideas.',
        category: 'flood',
        authorName: 'Sarah M.',
        authorId: 'default_user',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        likes: 12,
    },
    {
        id: 'post_2',
        title: 'Earthquake safety kit checklist',
        content: 'What should be included in a basic earthquake safety kit? Please share your essentials list.',
        category: 'earthquake',
        authorName: 'John D.',
        authorId: 'default_user',
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        likes: 8,
    },
    {
        id: 'post_3',
        title: 'Hurricane evacuation plan tips',
        content: 'Looking for hurricane evacuation plan tips for families with pets and elders.',
        category: 'hurricane',
        authorName: 'Maria L.',
        authorId: 'default_user',
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        likes: 15,
    },
];

export const seedPosts = async (db: any) => {
    for (const post of SAMPLE_POSTS) {
        await db.runAsync(
            `INSERT OR IGNORE INTO forum_posts_table
            (post_id, user_id, title, content, category, author_name, likes_count, created_at, updated_at, is_deleted)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
            [
                post.id,
                post.authorId,
                post.title,
                post.content,
                post.category,
                post.authorName,
                post.likes,
                post.createdAt,
                post.createdAt,
            ]
        );
    }
};

export const createPost = async (
    title: string,
    content: string,
    category: ForumCategory,
    authorName: string,
    userId: string = 'default_user'
): Promise<string> => {
    const db = await ensureDatabaseReady();
    const postId = generatePostId();

    await db.runAsync(
        `INSERT INTO forum_posts_table
        (post_id, user_id, title, content, category, author_name, created_at, updated_at, likes_count, is_deleted)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0)`,
        [postId, userId, title, content, category, authorName, new Date().toISOString(), new Date().toISOString()]
    );

    // Check for badge unlocks after creating a post
    try {
        const { checkAndUnlockBadges } = await import('../helpers/BadgeHelpers');
        await checkAndUnlockBadges(userId);
    } catch (error) {
        console.error('[ForumHelpers] Error checking badges:', error);
    }

    return postId;
};

export const getAllPosts = async (): Promise<ForumPost[]> => {
    const db = await ensureDatabaseReady();
    const countResult = await db.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) as count FROM forum_posts_table WHERE is_deleted = 0`
    );
    if (!countResult || countResult.count === 0) {
        await seedPosts(db);
    }

    const rows = await db.getAllAsync<any>(
        `SELECT
            p.post_id,
            p.title,
            p.content,
            p.category,
            p.user_id,
            p.author_name,
            p.created_at,
            p.likes_count,
            (SELECT COUNT(*) FROM forum_comments_table c WHERE c.post_id = p.post_id) as comments
        FROM forum_posts_table p
        WHERE p.is_deleted = 0
        ORDER BY p.created_at DESC`
    );

    return rows.map((row: any) => ({
        id: row.post_id,
        title: row.title,
        content: row.content,
        category: row.category as ForumCategory,
        authorName: row.author_name,
        authorId: row.user_id,
        createdAt: row.created_at,
        likes: row.likes_count || 0,
        comments: row.comments || 0,
    }));
};

export const searchPosts = async (keyword: string): Promise<ForumPost[]> => {
    const db = await ensureDatabaseReady();
    const like = `%${keyword.toLowerCase()}%`;
    const rows = await db.getAllAsync<any>(
        `SELECT
            p.post_id,
            p.title,
            p.content,
            p.category,
            p.user_id,
            p.author_name,
            p.created_at,
            p.likes_count,
            (SELECT COUNT(*) FROM forum_comments_table c WHERE c.post_id = p.post_id) as comments
        FROM forum_posts_table p
        WHERE p.is_deleted = 0 AND (LOWER(p.title) LIKE ? OR LOWER(p.content) LIKE ?)
        ORDER BY p.created_at DESC`,
        [like, like]
    );

    return rows.map((row: any) => ({
        id: row.post_id,
        title: row.title,
        content: row.content,
        category: row.category as ForumCategory,
        authorName: row.author_name,
        authorId: row.user_id,
        createdAt: row.created_at,
        likes: row.likes_count || 0,
        comments: row.comments || 0,
    }));
};

export const getPostById = async (postId: string): Promise<ForumPost | null> => {
    const db = await ensureDatabaseReady();
    const row = await db.getFirstAsync<any>(
        `SELECT
            p.post_id,
            p.title,
            p.content,
            p.category,
            p.user_id,
            p.author_name,
            p.created_at,
            p.likes_count,
            (SELECT COUNT(*) FROM forum_comments_table c WHERE c.post_id = p.post_id) as comments
        FROM forum_posts_table p
        WHERE p.is_deleted = 0 AND p.post_id = ?`,
        [postId]
    );

    if (!row) return null;

    return {
        id: row.post_id,
        title: row.title,
        content: row.content,
        category: row.category as ForumCategory,
        authorName: row.author_name,
        authorId: row.user_id,
        createdAt: row.created_at,
        likes: row.likes_count || 0,
        comments: row.comments || 0,
    };
};

export const editPost = async (postId: string, newTitle: string, newContent: string): Promise<boolean> => {
    const db = await ensureDatabaseReady();
    await db.runAsync(
        `UPDATE forum_posts_table SET title = ?, content = ?, updated_at = ? WHERE post_id = ?`,
        [newTitle, newContent, new Date().toISOString(), postId]
    );
    return true;
};

export const deletePost = async (postId: string): Promise<boolean> => {
    const db = await ensureDatabaseReady();
    await db.runAsync(`UPDATE forum_posts_table SET is_deleted = 1 WHERE post_id = ?`, [postId]);
    return true;
};

export const addLike = async (postId: string, userId: string = 'default_user'): Promise<boolean> => {
    const db = await ensureDatabaseReady();

    // Check if user already liked this post
    const existingLike = await db.getFirstAsync<{ like_id: string }>(
        `SELECT like_id FROM forum_likes_table WHERE post_id = ? AND user_id = ?`,
        [postId, userId]
    );

    if (existingLike) {
        // User already liked - remove the like
        await db.runAsync(
            `DELETE FROM forum_likes_table WHERE post_id = ? AND user_id = ?`,
            [postId, userId]
        );
        // Decrement like count
        await db.runAsync(`UPDATE forum_posts_table SET likes_count = CASE WHEN likes_count > 0 THEN likes_count - 1 ELSE 0 END WHERE post_id = ?`, [postId]);
        return false; // Unlike operation
    } else {
        // User hasn't liked - add the like
        const { generateLikeId } = await import('../utils/idGenerator');
        const likeId = generateLikeId();
        await db.runAsync(
            `INSERT INTO forum_likes_table (like_id, post_id, user_id) VALUES (?, ?, ?)`,
            [likeId, postId, userId]
        );
        // Increment like count
        await db.runAsync(`UPDATE forum_posts_table SET likes_count = likes_count + 1 WHERE post_id = ?`, [postId]);
        return true; // Like operation
    }
};

export const addComment = async (
    postId: string,
    content: string,
    authorName: string,
    userId: string = 'default_user'
): Promise<string> => {
    const db = await ensureDatabaseReady();
    const commentId = generateCommentId();

    await db.runAsync(
        `INSERT INTO forum_comments_table (comment_id, post_id, user_id, author_name, content, created_at)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [commentId, postId, userId, authorName, content, new Date().toISOString()]
    );

    return commentId;
};

export const getComments = async (postId: string): Promise<ForumComment[]> => {
    const db = await ensureDatabaseReady();
    const rows = await db.getAllAsync<any>(
        `SELECT comment_id, post_id, user_id, author_name, content, created_at
        FROM forum_comments_table
        WHERE post_id = ?
        ORDER BY created_at ASC`,
        [postId]
    );

    return rows.map((row: any) => ({
        id: row.comment_id,
        postId: row.post_id,
        authorId: row.user_id,
        authorName: row.author_name,
        content: row.content,
        createdAt: row.created_at,
    }));
};

export const getUserLikesForPost = async (postId: string, userId: string = 'default_user'): Promise<boolean> => {
    const db = await ensureDatabaseReady();
    const result = await db.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) as count FROM forum_likes_table WHERE post_id = ? AND user_id = ?`,
        [postId, userId]
    );
    return (result?.count || 0) > 0;
};
