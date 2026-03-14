/**
 * Settings Screen
 * App settings and preferences
 */

import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    Switch,
    Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import type { ProfileStackScreenProps } from '../navigation/NavigationTypes';
import { getSetting, saveSetting } from '../helpers/ProfileHelpers';

type SettingsScreenProps = ProfileStackScreenProps<'Settings'>;

const SettingsScreen: React.FC<SettingsScreenProps> = ({ navigation }) => {
    const [notifications, setNotifications] = useState(true);
    const [darkMode, setDarkMode] = useState(true);
    const [offlineMode, setOfflineMode] = useState(false);
    const [locationAccess, setLocationAccess] = useState(false);

    useFocusEffect(
        useCallback(() => {
            loadSettings();
        }, [])
    );

    const loadSettings = async () => {
        try {
            const notif = await getSetting('default_user', 'notifications_enabled');
            const dark = await getSetting('default_user', 'dark_mode');
            const offline = await getSetting('default_user', 'offline_mode');
            const location = await getSetting('default_user', 'location_access');

            if (notif !== null) setNotifications(notif);
            if (dark !== null) setDarkMode(dark);
            if (offline !== null) setOfflineMode(offline);
            if (location !== null) setLocationAccess(location);
        } catch (error) {
            console.error('[SettingsScreen] Error loading settings:', error);
        }
    };

    const handleToggleSetting = async (
        value: boolean,
        setter: (val: boolean) => void,
        settingKey: string
    ) => {
        setter(value);
        try {
            const success = await saveSetting('default_user', settingKey, value);
            if (!success) {
                Alert.alert('Error', 'Failed to save setting. Please try again.');
                setter(!value); // Revert the change
            }
        } catch (error) {
            console.error('[SettingsScreen] Error saving setting:', error);
            Alert.alert('Error', 'Failed to save setting. Please try again.');
            setter(!value); // Revert the change
        }
    };

    const handleClearCache = () => {
        Alert.alert('Clear Cache', 'Are you sure you want to clear the app cache?', [
            { text: 'Cancel', onPress: () => { } },
            {
                text: 'Clear',
                onPress: () => {
                    Alert.alert('Success', 'App cache cleared');
                },
            },
        ]);
    };

    const handlePrivacy = () => {
        Alert.alert('Privacy Policy', 'Privacy policy details would be shown here');
    };

    const handleAbout = () => {
        Alert.alert('About SafeSteps', 'SafeSteps v1.0.0\n© 2024 SafeSteps Inc.');
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <MaterialIcons name="chevron-left" size={28} color="#06b6d4" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Settings</Text>
                <View style={{ width: 28 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Notifications */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Notifications</Text>
                    <View style={styles.settingRow}>
                        <View style={styles.settingContent}>
                            <MaterialIcons name="notifications" size={20} color="#06b6d4" />
                            <View style={styles.settingText}>
                                <Text style={styles.settingLabel}>Push Notifications</Text>
                                <Text style={styles.settingDescription}>
                                    Receive task and alert notifications
                                </Text>
                            </View>
                        </View>
                        <Switch
                            value={notifications}
                            onValueChange={(value) =>
                                handleToggleSetting(value, setNotifications, 'notifications_enabled')
                            }
                            trackColor={{ false: '#334155', true: '#06b6d4' }}
                            thumbColor="#fff"
                        />
                    </View>
                </View>

                {/* Display */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Display</Text>
                    <View style={styles.settingRow}>
                        <View style={styles.settingContent}>
                            <MaterialIcons name="dark-mode" size={20} color="#06b6d4" />
                            <View style={styles.settingText}>
                                <Text style={styles.settingLabel}>Dark Mode</Text>
                                <Text style={styles.settingDescription}>
                                    Always enabled in this app
                                </Text>
                            </View>
                        </View>
                        <Switch
                            value={darkMode}
                            onValueChange={setDarkMode}
                            disabled
                            trackColor={{ false: '#334155', true: '#06b6d4' }}
                            thumbColor="#fff"
                        />
                    </View>
                </View>

                {/* Data & Privacy */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Data & Privacy</Text>
                    <View style={styles.settingRow}>
                        <View style={styles.settingContent}>
                            <MaterialIcons name="cloud-off" size={20} color="#06b6d4" />
                            <View style={styles.settingText}>
                                <Text style={styles.settingLabel}>Offline Mode</Text>
                                <Text style={styles.settingDescription}>
                                    Store data locally on device
                                </Text>
                            </View>
                        </View>
                        <Switch
                            value={offlineMode}
                            onValueChange={(value) =>
                                handleToggleSetting(value, setOfflineMode, 'offline_mode')
                            }
                            trackColor={{ false: '#334155', true: '#06b6d4' }}
                            thumbColor="#fff"
                        />
                    </View>

                    <View style={styles.settingRow}>
                        <View style={styles.settingContent}>
                            <MaterialIcons name="location-on" size={20} color="#06b6d4" />
                            <View style={styles.settingText}>
                                <Text style={styles.settingLabel}>Location Access</Text>
                                <Text style={styles.settingDescription}>
                                    For nearby resources and maps
                                </Text>
                            </View>
                        </View>
                        <Switch
                            value={locationAccess}
                            onValueChange={(value) =>
                                handleToggleSetting(value, setLocationAccess, 'location_access')
                            }
                            trackColor={{ false: '#334155', true: '#06b6d4' }}
                            thumbColor="#fff"
                        />
                    </View>
                </View>

                {/* Storage */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Storage</Text>
                    <TouchableOpacity style={styles.actionRow} onPress={handleClearCache}>
                        <View style={styles.settingContent}>
                            <MaterialIcons name="storage" size={20} color="#06b6d4" />
                            <View style={styles.settingText}>
                                <Text style={styles.settingLabel}>Clear Cache</Text>
                                <Text style={styles.settingDescription}>
                                    Free up app storage space
                                </Text>
                            </View>
                        </View>
                        <MaterialIcons name="chevron-right" size={24} color="#94a3b8" />
                    </TouchableOpacity>
                </View>

                {/* About */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>About</Text>
                    <TouchableOpacity style={styles.actionRow} onPress={handlePrivacy}>
                        <View style={styles.settingContent}>
                            <MaterialIcons name="privacy-tip" size={20} color="#06b6d4" />
                            <View style={styles.settingText}>
                                <Text style={styles.settingLabel}>Privacy Policy</Text>
                                <Text style={styles.settingDescription}>
                                    View our privacy policy
                                </Text>
                            </View>
                        </View>
                        <MaterialIcons name="chevron-right" size={24} color="#94a3b8" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionRow} onPress={handleAbout}>
                        <View style={styles.settingContent}>
                            <MaterialIcons name="info" size={20} color="#06b6d4" />
                            <View style={styles.settingText}>
                                <Text style={styles.settingLabel}>About SafeSteps</Text>
                                <Text style={styles.settingDescription}>
                                    Version and information
                                </Text>
                            </View>
                        </View>
                        <MaterialIcons name="chevron-right" size={24} color="#94a3b8" />
                    </TouchableOpacity>
                </View>

                {/* Spacer */}
                <View style={styles.spacer} />
            </ScrollView>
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
    section: {
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#1e293b',
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: '#94a3b8',
        textTransform: 'uppercase',
        marginBottom: 12,
        letterSpacing: 0.5,
    },
    settingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#1e293b',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
        marginBottom: 8,
    },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#1e293b',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
        marginBottom: 8,
    },
    settingContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
    },
    settingText: {
        flex: 1,
    },
    settingLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 2,
    },
    settingDescription: {
        fontSize: 12,
        color: '#94a3b8',
    },
    spacer: {
        height: 32,
    },
});

export default SettingsScreen;
