import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { getAllAlerts } from '../helpers/AlertsHelpers';
import { Alert as AlertType } from '../types/alerts';
import { MaterialIcons } from '@expo/vector-icons';

type AlertDetailRouteParams = {
    AlertDetail: {
        alertId: string;
    };
};

export default function AlertDetailScreen() {
    const route = useRoute<RouteProp<AlertDetailRouteParams, 'AlertDetail'>>();
    const navigation = useNavigation();
    const { alertId } = route.params;

    const [alert, setAlert] = useState<AlertType | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadAlert();
    }, [alertId]);

    const loadAlert = async () => {
        try {
            const alerts = await getAllAlerts();
            const foundAlert = alerts.find(a => a.alert_id === alertId);
            setAlert(foundAlert || null);
        } catch (error) {
            console.error('Error loading alert:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleActionButton = () => {
        if (alert?.action_guide_id) {
            (navigation as any).navigate('GuideContent', { guideId: alert.action_guide_id });
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
            </View>
        );
    }

    if (!alert) {
        return (
            <View style={styles.emptyContainer}>
                <MaterialIcons name="error-outline" size={64} color="#CCC" />
                <Text style={styles.emptyText}>Alert not found</Text>
            </View>
        );
    }

    const alertTypeColors: Record<string, string> = {
        'Critical': '#FF3B30',
        'Warning': '#FF9500',
        'Info': '#007AFF'
    };

    const alertTypeIcons: Record<string, any> = {
        'Critical': 'error',
        'Warning': 'warning',
        'Info': 'info'
    };

    return (
        <View style={styles.container}>
            <View style={[styles.header, { backgroundColor: alert.color || alertTypeColors[alert.alert_type] }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialIcons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                <View style={styles.headerContent}>
                    <View style={styles.alertTypeContainer}>
                        <MaterialIcons name={alert.icon as any || alertTypeIcons[alert.alert_type]} size={32} color="#FFF" />
                        <Text style={styles.alertTypeText}>{alert.alert_type.toUpperCase()}</Text>
                    </View>
                </View>
            </View>

            <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
                <View style={styles.titleContainer}>
                    <Text style={styles.title}>{alert.title}</Text>
                    <Text style={styles.timestamp}>{formatFullDate(alert.received_at)}</Text>
                </View>

                <View style={styles.messageContainer}>
                    <Text style={styles.messageLabel}>Alert Message:</Text>
                    <Text style={styles.message}>{alert.message}</Text>
                </View>

                <View style={styles.infoBox}>
                    <View style={styles.infoRow}>
                        <MaterialIcons name="access-time" size={20} color="#666" />
                        <Text style={styles.infoText}>Received: {formatFullDate(alert.received_at)}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <MaterialIcons name="priority-high" size={20} color="#666" />
                        <Text style={styles.infoText}>Priority: {alert.alert_type}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <MaterialIcons name={alert.is_read === 1 ? "visibility" : "visibility-off"} size={20} color="#666" />
                        <Text style={styles.infoText}>Status: {alert.is_read === 1 ? 'Read' : 'Unread'}</Text>
                    </View>
                </View>

                {alert.action_text && alert.action_guide_id && (
                    <TouchableOpacity
                        style={[styles.actionButton, { backgroundColor: alert.color || alertTypeColors[alert.alert_type] }]}
                        onPress={handleActionButton}
                    >
                        <MaterialIcons name="book" size={20} color="#FFF" />
                        <Text style={styles.actionButtonText}>{alert.action_text}</Text>
                    </TouchableOpacity>
                )}

                <View style={styles.safetyTips}>
                    <View style={styles.safetyTipHeader}>
                        <MaterialIcons name="info" size={20} color="#007AFF" />
                        <Text style={styles.safetyTipTitle}>Safety Reminders</Text>
                    </View>
                    <Text style={styles.safetyTip}>• Follow instructions from local authorities</Text>
                    <Text style={styles.safetyTip}>• Keep emergency supplies ready</Text>
                    <Text style={styles.safetyTip}>• Stay informed through official channels</Text>
                    <Text style={styles.safetyTip}>• Have evacuation plan prepared</Text>
                    <Text style={styles.safetyTip}>• Check on neighbors who may need help</Text>
                </View>

                <TouchableOpacity
                    style={styles.shareButton}
                    onPress={() => {
                        // Share functionality could be implemented here
                        console.log('Share alert');
                    }}
                >
                    <MaterialIcons name="share" size={20} color="#007AFF" />
                    <Text style={styles.shareButtonText}>Share Alert</Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}

const formatFullDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F5F5' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyText: { fontSize: 16, color: '#999', marginTop: 16 },
    header: { paddingTop: 50, paddingBottom: 20, paddingHorizontal: 16 },
    backButton: { marginBottom: 12 },
    headerContent: { alignItems: 'center' },
    alertTypeContainer: { alignItems: 'center' },
    alertTypeText: { fontSize: 16, fontWeight: 'bold', color: '#FFF', marginTop: 8, letterSpacing: 1 },
    content: { flex: 1 },
    contentContainer: { padding: 20 },
    titleContainer: { marginBottom: 20 },
    title: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 8 },
    timestamp: { fontSize: 14, color: '#666' },
    messageContainer: { backgroundColor: '#FFF', borderRadius: 12, padding: 16, marginBottom: 16, elevation: 2 },
    messageLabel: { fontSize: 12, fontWeight: 'bold', color: '#999', textTransform: 'uppercase', marginBottom: 8 },
    message: { fontSize: 16, color: '#333', lineHeight: 24 },
    infoBox: { backgroundColor: '#FFF', borderRadius: 12, padding: 16, marginBottom: 16, elevation: 2 },
    infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    infoText: { fontSize: 14, color: '#666', marginLeft: 12, flex: 1 },
    actionButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, borderRadius: 12, marginBottom: 16, elevation: 3 },
    actionButtonText: { fontSize: 16, fontWeight: 'bold', color: '#FFF', marginLeft: 8 },
    safetyTips: { backgroundColor: '#E3F2FD', borderRadius: 12, padding: 16, marginBottom: 16, borderLeftWidth: 4, borderLeftColor: '#007AFF' },
    safetyTipHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    safetyTipTitle: { fontSize: 16, fontWeight: 'bold', color: '#007AFF', marginLeft: 8 },
    safetyTip: { fontSize: 14, color: '#333', lineHeight: 22, marginBottom: 6 },
    shareButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, borderRadius: 12, backgroundColor: '#FFF', borderWidth: 2, borderColor: '#007AFF', marginBottom: 20 },
    shareButtonText: { fontSize: 16, fontWeight: 'bold', color: '#007AFF', marginLeft: 8 },
});
