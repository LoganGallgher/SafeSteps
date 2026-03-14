/**
 * Generate unique IDs without relying on crypto.getRandomValues()
 * Works in React Native environments
 */

export const generateId = (prefix: string = 'id'): string => {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const generatePostId = (): string => generateId('post');
export const generateUserId = (): string => generateId('user');
export const generateTaskId = (): string => generateId('task');
export const generateBadgeId = (): string => generateId('badge');
export const generateItemId = (): string => generateId('item');
export const generateResourceId = (): string => generateId('resource');
export const generateCommentId = (): string => generateId('comment');
export const generateLikeId = (): string => generateId('like');
