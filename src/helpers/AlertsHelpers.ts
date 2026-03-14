import { ensureDatabaseReady } from '../database/DatabaseInit';
import { Alert, AlertType } from '../types/alerts';

export const getAllAlerts = async (): Promise<Alert[]> => {
    try {
        const db = await ensureDatabaseReady();
        const alerts = await db.getAllAsync<Alert>(`
            SELECT alert_id, alert_title as title, alert_message as message, alert_type, icon, color, action_text, action_guide_id, received_at, is_read
            FROM alerts_history_table ORDER BY received_at DESC
        `);
        return alerts || [];
    } catch (error) {
        console.error('[AlertsHelpers] Error:', error);
        throw error;
    }
};

export const saveAlert = async (title: string, message: string, alertType: AlertType, actionText?: string, actionGuideId?: string): Promise<string> => {
    try {
        const db = await ensureDatabaseReady();
        const alertId = `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        const colors: Record<AlertType, string> = {
            'Critical': '#FF3B30',
            'Warning': '#FF9500',
            'Info': '#007AFF'
        };

        const icons: Record<AlertType, string> = {
            'Critical': 'error',
            'Warning': 'warning',
            'Info': 'info'
        };

        await db.runAsync(
            `INSERT INTO alerts_history_table (alert_id, alert_title, alert_message, alert_type, icon, color, action_text, action_guide_id, received_at, is_read)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), 0)`,
            [alertId, title, message, alertType, icons[alertType], colors[alertType], actionText || null, actionGuideId || null]
        );

        return alertId;
    } catch (error) {
        console.error('[AlertsHelpers] Error saving alert:', error);
        throw error;
    }
};

export const markAlertAsRead = async (alertId: string): Promise<void> => {
    try {
        const db = await ensureDatabaseReady();
        await db.runAsync(`UPDATE alerts_history_table SET is_read = 1 WHERE alert_id = ?`, [alertId]);
    } catch (error) {
        console.error('[AlertsHelpers] Error marking read:', error);
        throw error;
    }
};

export const deleteAlert = async (alertId: string): Promise<void> => {
    try {
        const db = await ensureDatabaseReady();
        await db.runAsync(`DELETE FROM alerts_history_table WHERE alert_id = ?`, [alertId]);
    } catch (error) {
        console.error('[AlertsHelpers] Error deleting:', error);
        throw error;
    }
};

export const seedAlerts = async (): Promise<void> => {
    try {
        const db = await ensureDatabaseReady();
        const existingCount = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM alerts_history_table');
        if (existingCount && existingCount.count > 0) {
            console.log('[AlertsHelpers] Alerts already seeded');
            return;
        }

        const sampleAlerts = [
            { title: 'Flash Flood Warning', message: 'Flash flood warning in your area. Move to higher ground immediately. Avoid driving through flooded roads.', type: 'Critical' as AlertType, actionText: 'View Flood Guide', actionGuideId: 'flood-001' },
            { title: 'Evacuation Order Issued', message: 'Mandatory evacuation order for coastal zones. Follow evacuation routes to designated shelters.', type: 'Critical' as AlertType },
            { title: 'Air Quality Alert', message: 'Poor air quality expected. Stay indoors and avoid strenuous activities. Close windows and doors.', type: 'Warning' as AlertType },
            { title: 'High Wind Warning', message: 'High winds expected (40-60 mph). Secure outdoor objects. Avoid travel if possible.', type: 'Warning' as AlertType },
            { title: 'Severe Thunderstorm Approaching', message: 'Severe thunderstorms approaching your area. Seek indoor shelter away from windows.', type: 'Warning' as AlertType },
            { title: 'Weather Update', message: 'Weather conditions improving. Stay alert for further updates from local authorities.', type: 'Info' as AlertType },
        ];

        for (const alert of sampleAlerts) {
            const colors: Record<AlertType, string> = {
                'Critical': '#FF3B30',
                'Warning': '#FF9500',
                'Info': '#007AFF'
            };

            const icons: Record<AlertType, string> = {
                'Critical': 'error',
                'Warning': 'warning',
                'Info': 'info'
            };

            const alertId = `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            await db.runAsync(
                `INSERT INTO alerts_history_table (alert_id, alert_title, alert_message, alert_type, icon, color, action_text, action_guide_id, received_at, is_read)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), 0)`,
                [alertId, alert.title, alert.message, alert.type, icons[alert.type], colors[alert.type], alert.actionText || null, alert.actionGuideId || null]
            );
        }

        console.log('[AlertsHelpers] ✅ Seeded', sampleAlerts.length, 'alerts');
    } catch (error) {
        console.error('[AlertsHelpers] Error seeding:', error);
        throw error;
    }
};
