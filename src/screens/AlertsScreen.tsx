import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { getAllAlerts, markAlertAsRead, deleteAlert, seedAlerts } from '../helpers/AlertsHelpers';
import { Alert as AlertType } from '../types/alerts';
import { MaterialIcons } from '@expo/vector-icons';
import { Swipeable } from 'react-native-gesture-handler';

export default function AlertsScreen() {
    const navigation = useNavigation();
    const [alerts, setAlerts] = useState<AlertType[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadAlerts();
    }, []);

    const loadAlerts = async () => {
        try {
            setLoading(true);
            await seedAlerts(); // Seed if needed
            const result = await getAllAlerts();
            setAlerts(result);
        } catch (error) {
            console.error('Error loading alerts:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAlertPress = async (alert: AlertType) => {
        if (alert.is_read === 0) {
            await markAlertAsRead(alert.alert_id);
            setAlerts(prev => prev.map(a => a.alert_id === alert.alert_id ? { ...a, is_read: 1 } : a));
        }
        (navigation as any).navigate('AlertDetail', { alertId: alert.alert_id });
    };

    const handleDelete = async (alertId: string) => {
        Alert.alert(
            'Delete Alert',
            'Are you sure you want to delete this alert?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteAlert(alertId);
                            setAlerts(prev => prev.filter(a => a.alert_id !== alertId));
                        } catch (error) {
                            console.error('Error deleting alert:', error);
                        }
                    },
                },
            ]
        );
    };

    const renderRightActions = (alertId: string) => (
        <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDelete(alertId)}
        >
            <MaterialIcons name="delete" size={24} color="#FFF" />
            <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>
    );

    const renderAlertCard = ({ item }: { item: AlertType }) => {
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
            <Swipeable renderRightActions={() => renderRightActions(item.alert_id)}>
                <TouchableOpacity
                    style={[styles.alertCard, item.is_read === 0 && styles.alertCardUnread]}
                    onPress={() => handleAlertPress(item)}
                >
                    <View style={[styles.alertIconContainer, { backgroundColor: item.color || alertTypeColors[item.alert_type] }]}>
                        <MaterialIcons name={item.icon as any || alertTypeIcons[item.alert_type]} size={28} color="#FFF" />
                    </View>
                    <View style={styles.alertContent}>
                        <View style={styles.alertHeader}>
                            <Text style={styles.alertTitle} numberOfLines={1}>{item.title}</Text>
                            {item.is_read === 0 && <View style={styles.unreadDot} />}
                        </View>
                        <Text style={styles.alertMessage} numberOfLines={2}>{item.message}</Text>
                        <View style={styles.alertFooter}>
                            <Text style={[styles.alertType, { color: item.color || alertTypeColors[item.alert_type] }]}>
                                {item.alert_type.toUpperCase()}
                            </Text>
                            <Text style={styles.alertTime}>{formatTime(item.received_at)}</Text>
                        </View>
                    </View>
                    <MaterialIcons name="chevron-right" size={24} color="#CCC" />
                </TouchableOpacity>
            </Swipeable>
        );
    };

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString('en-US', { timeZone: 'Asia/Singapore' });
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Emergency Alerts</Text>
                <Text style={styles.headerSubtitle}>{alerts.filter(a => a.is_read === 0).length} unread</Text>
            </View>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#007AFF" />
                </View>
            ) : alerts.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <MaterialIcons name="notifications-none" size={64} color="#CCC" />
                    <Text style={styles.emptyText}>No alerts</Text>
                    <Text style={styles.emptySubtext}>You'll see emergency alerts here</Text>
                </View>
            ) : (
                <FlatList
                    data={alerts}
                    renderItem={renderAlertCard}
                    keyExtractor={(item) => item.alert_id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F5F5' },
    header: { backgroundColor: '#007AFF', padding: 20, paddingTop: 60 },
    headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#FFF' },
    headerSubtitle: { fontSize: 14, color: '#FFF', opacity: 0.9, marginTop: 4 },
    listContent: { padding: 16 },
    alertCard: { backgroundColor: '#FFF', borderRadius: 12, padding: 16, marginBottom: 12, flexDirection: 'row', alignItems: 'center', elevation: 2 },
    alertCardUnread: { borderLeftWidth: 4, borderLeftColor: '#007AFF' },
    alertIconContainer: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    alertContent: { flex: 1 },
    alertHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
    alertTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', flex: 1 },
    unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#007AFF', marginLeft: 8 },
    alertMessage: { fontSize: 14, color: '#666', lineHeight: 20, marginBottom: 8 },
    alertFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    alertType: { fontSize: 12, fontWeight: 'bold' },
    alertTime: { fontSize: 12, color: '#999' },
    deleteButton: { backgroundColor: '#FF3B30', justifyContent: 'center', alignItems: 'center', width: 80, borderRadius: 12, marginBottom: 12 },
    deleteText: { color: '#FFF', fontSize: 12, fontWeight: 'bold', marginTop: 4 },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
    emptyText: { fontSize: 18, fontWeight: 'bold', color: '#999', marginTop: 16 },
    emptySubtext: { fontSize: 14, color: '#CCC', marginTop: 8 },
});
