// TypeScript types for Emergency Alerts

export type AlertType = 'Critical' | 'Warning' | 'Info';

export interface Alert {
    alert_id: string;
    title: string;
    message: string;
    alert_type: AlertType;
    is_read: number; // SQLite boolean (0 or 1)
    received_at: string; // ISO date string
    icon: string; // icon name for alert type
    color: string; // Color for alert type
    action_text?: string; // Optional action button text
    action_guide_id?: string; // Link to related guide
}

export interface NotificationConfig {
    title: string;
    message: string;
    sound?: boolean;
    vibration?: boolean;
    priority?: 'high' | 'default' | 'low';
}
