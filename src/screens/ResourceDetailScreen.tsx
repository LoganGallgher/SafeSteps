/**
 * Resource Detail Screen
 * View details for a specific local resource
 */

import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    Linking,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import type { MapStackScreenProps } from '../navigation/NavigationTypes';
import { getResourceById, Resource } from './MapHelpers';

type ResourceDetailScreenProps = MapStackScreenProps<'ResourceDetail'>;

const ResourceDetailScreen: React.FC<ResourceDetailScreenProps> = ({
    route,
    navigation,
}) => {
    const { resourceId } = route.params;
    const [resource, setResource] = useState<Resource | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            const data = await getResourceById(resourceId);
            setResource(data);
            setLoading(false);
        };
        load();
    }, [resourceId]);

    const handleCall = () => {
        if (!resource) return;
        const phone = resource.phone.replace(/[^0-9+]/g, '');
        Linking.openURL(`tel:${phone}`);
    };

    const handleDirections = () => {
        if (!resource) return;
        const url = `https://www.google.com/maps/dir/?api=1&destination=${resource.latitude},${resource.longitude}`;
        Linking.openURL(url);
    };

    const getResourceIcon = (type: Resource['type']) => {
        switch (type) {
            case 'hospital':
                return 'local-hospital';
            case 'shelter':
                return 'home';
            case 'fire_station':
                return 'fire-truck';
            case 'police':
                return 'security';
            case 'water_station':
                return 'water-drop';
            case 'evacuation_center':
                return 'meeting-room';
            case 'school':
                return 'school';
            default:
                return 'location-on';
        }
    };

    const getResourceColor = (type: Resource['type']) => {
        switch (type) {
            case 'hospital':
                return '#ef4444';
            case 'shelter':
                return '#10b981';
            case 'fire_station':
                return '#f59e0b';
            case 'police':
                return '#3b82f6';
            case 'water_station':
                return '#06b6d4';
            case 'evacuation_center':
                return '#a855f7';
            case 'school':
                return '#f97316';
            default:
                return '#64748b';
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <MaterialIcons name="chevron-left" size={28} color="#06b6d4" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Resource Details</Text>
                <View style={{ width: 28 }} />
            </View>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#06b6d4" />
                    <Text style={styles.loadingText}>Loading resource...</Text>
                </View>
            ) : !resource ? (
                <View style={styles.loadingContainer}>
                    <MaterialIcons name="error-outline" size={32} color="#f59e0b" />
                    <Text style={styles.loadingText}>Resource not found</Text>
                </View>
            ) : (
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Resource Header */}
                    <View style={styles.resourceHeader}>
                        <View style={styles.typeIcon}>
                            <MaterialIcons
                                name={getResourceIcon(resource.type)}
                                size={32}
                                color={getResourceColor(resource.type)}
                            />
                        </View>
                        <Text style={styles.resourceName}>{resource.name}</Text>
                        <Text style={styles.resourceCategory}>{resource.type.replace('_', ' ')}</Text>
                    </View>

                    {/* Quick Actions */}
                    <View style={styles.actionsGrid}>
                        <TouchableOpacity style={styles.actionButton} onPress={handleCall}>
                            <MaterialIcons name="phone" size={20} color="#06b6d4" />
                            <Text style={styles.actionLabel}>Call</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionButton} onPress={handleDirections}>
                            <MaterialIcons name="directions" size={20} color="#06b6d4" />
                            <Text style={styles.actionLabel}>Directions</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Information Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Information</Text>

                        <View style={styles.infoItem}>
                            <MaterialIcons name="location-on" size={18} color="#06b6d4" />
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>Address</Text>
                                <Text style={styles.infoValue}>{resource.address}</Text>
                            </View>
                        </View>

                        <View style={styles.infoItem}>
                            <MaterialIcons name="phone" size={18} color="#06b6d4" />
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>Phone</Text>
                                <Text style={styles.infoValue}>{resource.phone}</Text>
                            </View>
                        </View>

                        <View style={styles.infoItem}>
                            <MaterialIcons name="access-time" size={18} color="#06b6d4" />
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>Hours</Text>
                                <Text style={styles.infoValue}>{resource.hours}</Text>
                            </View>
                        </View>
                    </View>

                    {/* Services Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Services Available</Text>
                        <View style={styles.servicesList}>
                            {resource.services.map((service, index) => (
                                <View key={index} style={styles.serviceItem}>
                                    <MaterialIcons name="check" size={16} color="#06b6d4" />
                                    <Text style={styles.serviceText}>{service}</Text>
                                </View>
                            ))}
                        </View>
                    </View>

                    {/* Save Resource Button */}
                    <TouchableOpacity style={styles.saveButton}>
                        <MaterialIcons name="bookmark-border" size={20} color="#fff" />
                        <Text style={styles.saveButtonText}>Save Resource</Text>
                    </TouchableOpacity>
                </ScrollView>
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f172a',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#1e293b',
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
    },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40,
    },
    loadingText: {
        marginTop: 8,
        color: '#94a3b8',
        fontSize: 13,
    },
    scrollContent: {
        paddingBottom: 32,
    },
    resourceHeader: {
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 24,
        backgroundColor: '#1e293b',
        marginHorizontal: 16,
        marginTop: 16,
        borderRadius: 12,
    },
    typeIcon: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#334155',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    resourceName: {
        fontSize: 18,
        fontWeight: '700',
        color: '#fff',
        textAlign: 'center',
        marginBottom: 8,
    },
    resourceCategory: {
        fontSize: 14,
        color: '#94a3b8',
        textAlign: 'center',
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    ratingText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#f59e0b',
    },
    reviewsText: {
        fontSize: 12,
        color: '#94a3b8',
    },
    actionsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        marginTop: 16,
        gap: 12,
    },
    actionButton: {
        flex: 1,
        backgroundColor: '#1e293b',
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: 'center',
        gap: 6,
    },
    actionLabel: {
        fontSize: 11,
        fontWeight: '600',
        color: '#cbd5e1',
    },
    section: {
        paddingHorizontal: 16,
        marginTop: 24,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
        marginBottom: 12,
    },
    infoItem: {
        flexDirection: 'row',
        gap: 12,
        backgroundColor: '#1e293b',
        borderRadius: 8,
        padding: 12,
        marginBottom: 8,
        alignItems: 'flex-start',
    },
    infoContent: {
        flex: 1,
    },
    infoLabel: {
        fontSize: 11,
        color: '#94a3b8',
        marginBottom: 2,
    },
    infoValue: {
        fontSize: 14,
        fontWeight: '500',
        color: '#fff',
    },
    servicesList: {
        backgroundColor: '#1e293b',
        borderRadius: 8,
        padding: 12,
    },
    serviceItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 8,
    },
    serviceText: {
        fontSize: 13,
        color: '#cbd5e1',
    },
    saveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#06b6d4',
        marginHorizontal: 16,
        marginTop: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    saveButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
    },
});

export default ResourceDetailScreen;
