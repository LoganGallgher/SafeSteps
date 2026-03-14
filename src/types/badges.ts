/**
 * Badge System Types
 */

export type BadgeTier = 'bronze' | 'silver' | 'gold';

export interface BadgeDefinition {
    id: string;
    name: string;
    tier: BadgeTier;
    icon: string;
    description: string;
    points: number;
    unlockCondition: string;
    unlockedAt?: string;
}

export interface UserBadge {
    badge_id: string;
    user_id: string;
    badge_name: string;
    badge_tier: BadgeTier;
    badge_icon: string;
    unlocked_date: string | null;
    created_at: string;
}

export interface BadgeProgress {
    badgeId: string;
    current: number;
    target: number;
    percentage: number;
}
