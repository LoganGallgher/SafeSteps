// TypeScript types for Emergency Guides

export type GuideCategory = 'Flood' | 'Earthquake' | 'Hurricane' | 'Fire' | 'FirstAid' | 'General';

export interface Guide {
    guide_id: number;
    title: string;
    category: GuideCategory;
    read_time: number; // in minutes
    last_updated: string; // ISO date string
    is_bookmarked: number; // SQLite boolean (0 or 1)
    icon: string; // icon name for disaster type
    preview: string; // Short preview text
}

export interface GuideContent {
    guide_id: number;
    content: string; // Full markdown/text content
    sections: GuideSection[];
}

export interface GuideSection {
    title: string;
    type: 'before' | 'during' | 'after' | 'general' | 'warning';
    content: string;
    steps?: string[]; // For numbered steps
    isImportant?: boolean; // Highlight as warning box
}

export interface Bookmark {
    bookmark_id: number;
    guide_id: number;
    user_id: number;
    created_at: string;
}
