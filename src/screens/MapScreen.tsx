/**
 * Map Screen
 * View local resources (hospitals, shelters, etc.) on a map
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    View,
    ScrollView,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    FlatList,
    TextInput,
    RefreshControl,
    Linking,
} from 'react-native';
import MapView, { Callout, Marker, Region } from 'react-native-maps';
import * as Location from 'expo-location';
import NetInfo from '@react-native-community/netinfo';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import type { MapScreenProps } from '../navigation/NavigationTypes';
import {
    calculateDistanceKm,
    getResources,
    searchResources,
    Resource,
    ResourceType,
} from './MapHelpers';

const DEFAULT_REGION: Region = {
    latitude: 1.3521,
    longitude: 103.8198,
    latitudeDelta: 0.15,
    longitudeDelta: 0.15,
};

const FILTERS: Array<{ id: 'all' | ResourceType; label: string }> = [
    { id: 'all', label: 'All' },
    { id: 'hospital', label: 'Hospital' },
    { id: 'shelter', label: 'Shelter' },
    { id: 'fire_station', label: 'Fire' },
    { id: 'police', label: 'Police' },
    { id: 'water_station', label: 'Water' },
    { id: 'evacuation_center', label: 'Evacuation' },
    { id: 'school', label: 'School' },
];

const MapScreen: React.FC<MapScreenProps> = ({ navigation }) => {
    const [selectedType, setSelectedType] = useState<'all' | ResourceType>('all');
    const [resources, setResources] = useState<Resource[]>([]);
    const [filteredResources, setFilteredResources] = useState<Resource[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [suggestions, setSuggestions] = useState<Resource[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
    const [region, setRegion] = useState<Region>(DEFAULT_REGION);
    const [isOffline, setIsOffline] = useState(false);

    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener((state) => {
            setIsOffline(!state.isConnected);
        });
        return () => unsubscribe();
    }, []);

    const requestLocation = useCallback(async () => {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            return;
        }
        const position = await Location.getCurrentPositionAsync({});
        const coords = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
        };
        setUserLocation(coords);
        setRegion((prev) => ({
            ...prev,
            latitude: coords.latitude,
            longitude: coords.longitude,
        }));
    }, []);

    const loadResources = useCallback(async () => {
        const data = await getResources();
        setResources(data);
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadResources();
            requestLocation();
        }, [loadResources, requestLocation])
    );

    useEffect(() => {
        if (selectedType === 'all') {
            setFilteredResources(resources);
            return;
        }
        setFilteredResources(resources.filter((resource) => resource.type === selectedType));
    }, [resources, selectedType]);

    useEffect(() => {
        if (!searchQuery.trim()) {
            setSuggestions([]);
            return;
        }
        searchResources(searchQuery.trim())
            .then((results) => setSuggestions(results.slice(0, 5)))
            .catch(() => setSuggestions([]));
    }, [searchQuery]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadResources();
        setRefreshing(false);
    }, [loadResources]);

    const resourceCounts = useMemo(() => {
        const counts: Record<string, number> = {};
        resources.forEach((resource) => {
            counts[resource.type] = (counts[resource.type] || 0) + 1;
        });
        return counts;
    }, [resources]);

    const getResourceIcon = (type: ResourceType) => {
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

    const getResourceColor = (type: ResourceType) => {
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

    const formatDistance = (resource: Resource) => {
        if (!userLocation) return '—';
        const km = calculateDistanceKm(userLocation, {
            latitude: resource.latitude,
            longitude: resource.longitude,
        });
        return `${km.toFixed(1)} km`;
    };

    const openDirections = (resource: Resource) => {
        const url = `https://www.google.com/maps/dir/?api=1&destination=${resource.latitude},${resource.longitude}`;
        Linking.openURL(url);
    };

    const callResource = (resource: Resource) => {
        const phone = resource.phone.replace(/[^0-9+]/g, '');
        Linking.openURL(`tel:${phone}`);
    };

    const renderResourceItem = ({ item }: { item: Resource }) => (
        <TouchableOpacity
            style={styles.resourceCard}
            onPress={() => navigation.navigate('ResourceDetail', { resourceId: item.id })}
        >
            <View
                style={[
                    styles.iconContainer,
                    { backgroundColor: getResourceColor(item.type) },
                ]}
            >
                <MaterialIcons name={getResourceIcon(item.type) as any} size={24} color="#fff" />
            </View>
            <View style={styles.resourceInfo}>
                <Text style={styles.resourceName}>{item.name}</Text>
                <Text style={styles.resourceAddress}>{item.address}</Text>
                <View style={styles.resourceFooter}>
                    <View style={styles.phoneContainer}>
                        <MaterialIcons name="phone" size={14} color="#94a3b8" />
                        <Text style={styles.phoneText}>{item.phone}</Text>
                    </View>
                    <View style={styles.distanceContainer}>
                        <MaterialIcons name="navigation" size={14} color="#94a3b8" />
                        <Text style={styles.distanceText}>{formatDistance(item)}</Text>
                    </View>
                </View>
            </View>
            <MaterialIcons name="chevron-right" size={24} color="#94a3b8" />
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            {isOffline && (
                <View style={styles.offlineBanner}>
                    <MaterialIcons name="cloud-off" size={16} color="#f59e0b" />
                    <Text style={styles.offlineText}>Offline Mode</Text>
                </View>
            )}

            <View style={styles.searchContainer}>
                <MaterialIcons name="search" size={20} color="#94a3b8" />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search by name or address"
                    placeholderTextColor="#64748b"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
                {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchQuery('')}>
                        <MaterialIcons name="close" size={20} color="#94a3b8" />
                    </TouchableOpacity>
                )}
            </View>

            {suggestions.length > 0 && (
                <View style={styles.suggestionsContainer}>
                    {suggestions.map((item) => (
                        <TouchableOpacity
                            key={item.id}
                            style={styles.suggestionItem}
                            onPress={() => {
                                setSearchQuery(item.name);
                                setSuggestions([]);
                                navigation.navigate('ResourceDetail', { resourceId: item.id });
                            }}
                        >
                            <MaterialIcons name="location-on" size={16} color="#94a3b8" />
                            <Text style={styles.suggestionText}>{item.name}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}

            <View style={styles.mapContainer}>
                <MapView
                    style={styles.map}
                    region={region}
                    onRegionChangeComplete={setRegion}
                    showsUserLocation
                >
                    {filteredResources.map((resource) => (
                        <Marker
                            key={resource.id}
                            coordinate={{
                                latitude: resource.latitude,
                                longitude: resource.longitude,
                            }}
                            pinColor={getResourceColor(resource.type)}
                        >
                            <Callout tooltip>
                                <View style={styles.calloutCard}>
                                    <Text style={styles.calloutTitle}>{resource.name}</Text>
                                    <Text style={styles.calloutSubtitle}>{resource.address}</Text>
                                    <Text style={styles.calloutSubtitle}>Hours: {resource.hours}</Text>
                                    <Text style={styles.calloutSubtitle}>
                                        Services: {resource.services.join(', ') || 'N/A'}
                                    </Text>
                                    <View style={styles.calloutActions}>
                                        <TouchableOpacity
                                            style={styles.calloutButton}
                                            onPress={() => callResource(resource)}
                                        >
                                            <MaterialIcons name="phone" size={16} color="#fff" />
                                            <Text style={styles.calloutButtonText}>Call</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            style={[styles.calloutButton, styles.calloutButtonAlt]}
                                            onPress={() => openDirections(resource)}
                                        >
                                            <MaterialIcons name="directions" size={16} color="#fff" />
                                            <Text style={styles.calloutButtonText}>Directions</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </Callout>
                        </Marker>
                    ))}
                </MapView>
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.filterContainer}
            >
                {FILTERS.map((type) => (
                    <TouchableOpacity
                        key={type.id}
                        style={[
                            styles.filterButton,
                            selectedType === type.id && styles.filterButtonActive,
                        ]}
                        onPress={() => setSelectedType(type.id)}
                    >
                        <Text
                            style={[
                                styles.filterText,
                                selectedType === type.id && styles.filterTextActive,
                            ]}
                        >
                            {type.label}
                        </Text>
                        {type.id !== 'all' && (
                            <View style={styles.countBadge}>
                                <Text style={styles.countText}>{resourceCounts[type.id] || 0}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                ))}
            </ScrollView>

            <FlatList
                data={filteredResources}
                renderItem={renderResourceItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContainer}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#06b6d4" />}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f172a',
    },
    offlineBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 8,
        paddingHorizontal: 16,
        backgroundColor: '#1e293b',
    },
    offlineText: {
        color: '#f59e0b',
        fontSize: 12,
        fontWeight: '600',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#1e293b',
        gap: 8,
    },
    searchInput: {
        flex: 1,
        color: '#fff',
        fontSize: 14,
    },
    suggestionsContainer: {
        backgroundColor: '#1e293b',
        marginHorizontal: 16,
        borderRadius: 8,
        paddingVertical: 6,
        marginBottom: 8,
    },
    suggestionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    suggestionText: {
        color: '#e2e8f0',
        fontSize: 13,
    },
    mapContainer: {
        height: 260,
        marginHorizontal: 16,
        marginTop: 12,
        borderRadius: 16,
        overflow: 'hidden',
    },
    map: {
        flex: 1,
    },
    calloutCard: {
        backgroundColor: '#0f172a',
        padding: 12,
        borderRadius: 12,
        width: 220,
        gap: 4,
    },
    calloutTitle: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 14,
    },
    calloutSubtitle: {
        color: '#cbd5e1',
        fontSize: 12,
    },
    calloutActions: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 8,
    },
    calloutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#06b6d4',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
    },
    calloutButtonAlt: {
        backgroundColor: '#64748b',
    },
    calloutButtonText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '600',
    },
    filterContainer: {
        paddingHorizontal: 12,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#1e293b',
    },
    filterButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        marginHorizontal: 4,
        backgroundColor: '#1e293b',
        borderRadius: 20,
        gap: 6,
    },
    filterButtonActive: {
        backgroundColor: '#06b6d4',
    },
    filterText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#94a3b8',
    },
    filterTextActive: {
        color: '#fff',
    },
    countBadge: {
        backgroundColor: '#0f172a',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 10,
    },
    countText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: '700',
    },
    listContainer: {
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    resourceCard: {
        backgroundColor: '#1e293b',
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    resourceInfo: {
        flex: 1,
    },
    resourceName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 2,
    },
    resourceAddress: {
        fontSize: 12,
        color: '#94a3b8',
        marginBottom: 8,
    },
    resourceFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    phoneContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    phoneText: {
        fontSize: 11,
        color: '#cbd5e1',
    },
    distanceContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    distanceText: {
        fontSize: 11,
        color: '#cbd5e1',
    },
});

export default MapScreen;
