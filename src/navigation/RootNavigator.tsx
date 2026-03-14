/**
 * Navigation Configuration
 * Bottom Tab Navigator and Stack Navigators setup
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';

import type {
    HomeStackParamList,
    TasksStackParamList,
    MapStackParamList,
    ForumStackParamList,
    ProfileStackParamList,
    BottomTabParamList,
} from './NavigationTypes';

// Screen imports (will be imported from screens folder)
import HomeScreen from '../screens/HomeScreen';
import TasksScreen from '../screens/TasksScreen';
import MapScreen from '../screens/MapScreen';
import ForumScreen from '../screens/ForumScreen';
import ProfileScreen from '../screens/ProfileScreen';

// Sub-screen imports
import EmergencyKitScreen from '../screens/EmergencyKitScreen';
import TaskDetailScreen from '../screens/TaskDetailScreen';
import ViewPostScreen from '../screens/ViewPostScreen';
import CreatePostScreen from '../screens/CreatePostScreen';
import ResourceDetailScreen from '../screens/ResourceDetailScreen';
import SettingsScreen from '../screens/SettingsScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import BadgeDetailScreen from '../screens/BadgeDetailScreen';
import GuidesScreen from '../screens/GuidesScreen';
import GuideContentScreen from '../screens/GuideContentScreen';
import AlertsScreen from '../screens/AlertsScreen';
import AlertDetailScreen from '../screens/AlertDetailScreen';

// Create Navigators
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const TasksStack = createNativeStackNavigator<TasksStackParamList>();
const MapStack = createNativeStackNavigator<MapStackParamList>();
const ForumStack = createNativeStackNavigator<ForumStackParamList>();
const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();
const BottomTab = createBottomTabNavigator<BottomTabParamList>();

// ==========================================
// HOME STACK NAVIGATOR
// ==========================================
function HomeStackNavigator() {
    return (
        <HomeStack.Navigator
            screenOptions={{
                headerShown: true,
                headerStyle: {
                    backgroundColor: '#0f172a',
                },
                headerTintColor: '#fff',
                headerTitleStyle: {
                    fontWeight: 'bold',
                },
            }}
        >
            <HomeStack.Screen
                name="HomeMain"
                component={HomeScreen as any}
                options={{
                    title: 'SafeSteps Dashboard',
                }}
            />
            <HomeStack.Screen
                name="Guides"
                component={GuidesScreen as any}
                options={{
                    title: 'Emergency Guides',
                }}
            />
            <HomeStack.Screen
                name="GuideContent"
                component={GuideContentScreen as any}
                options={{
                    headerShown: false,
                }}
            />
            <HomeStack.Screen
                name="Alerts"
                component={AlertsScreen as any}
                options={{
                    title: 'Emergency Alerts',
                }}
            />
            <HomeStack.Screen
                name="AlertDetail"
                component={AlertDetailScreen as any}
                options={{
                    headerShown: false,
                }}
            />
        </HomeStack.Navigator>
    );
}

// ==========================================
// TASKS STACK NAVIGATOR
// ==========================================
function TasksStackNavigator() {
    return (
        <TasksStack.Navigator
            screenOptions={{
                headerShown: true,
                headerStyle: {
                    backgroundColor: '#0f172a',
                },
                headerTintColor: '#fff',
                headerTitleStyle: {
                    fontWeight: 'bold',
                },
            }}
        >
            <TasksStack.Screen
                name="TasksMain"
                component={TasksScreen as any}
                options={{
                    title: 'Preparedness Tasks',
                }}
            />
            <TasksStack.Screen
                name="EmergencyKit"
                component={EmergencyKitScreen}
                options={{
                    title: 'Emergency Kit Builder',
                }}
            />
            <TasksStack.Screen
                name="TaskDetail"
                component={TaskDetailScreen}
                options={{
                    title: 'Task Details',
                }}
            />
        </TasksStack.Navigator>
    );
}

// ==========================================
// MAP STACK NAVIGATOR
// ==========================================
function MapStackNavigator() {
    return (
        <MapStack.Navigator
            screenOptions={{
                headerShown: true,
                headerStyle: {
                    backgroundColor: '#0f172a',
                },
                headerTintColor: '#fff',
                headerTitleStyle: {
                    fontWeight: 'bold',
                },
            }}
        >
            <MapStack.Screen
                name="MapMain"
                component={MapScreen as any}
                options={{
                    title: 'Local Resources',
                }}
            />
            <MapStack.Screen
                name="ResourceDetail"
                component={ResourceDetailScreen}
                options={{
                    title: 'Resource Details',
                }}
            />
        </MapStack.Navigator>
    );
}

// ==========================================
// FORUM STACK NAVIGATOR
// ==========================================
function ForumStackNavigator() {
    return (
        <ForumStack.Navigator
            screenOptions={{
                headerShown: true,
                headerStyle: {
                    backgroundColor: '#0f172a',
                },
                headerTintColor: '#fff',
                headerTitleStyle: {
                    fontWeight: 'bold',
                },
            }}
        >
            <ForumStack.Screen
                name="ForumMain"
                component={ForumScreen as any}
                options={{
                    title: 'Community Forum',
                }}
            />
            <ForumStack.Screen
                name="ViewPost"
                component={ViewPostScreen}
                options={{
                    title: 'Discussion',
                }}
            />
            <ForumStack.Screen
                name="CreatePost"
                component={CreatePostScreen}
                options={{
                    title: 'New Post',
                }}
            />
        </ForumStack.Navigator>
    );
}

// ==========================================
// PROFILE STACK NAVIGATOR
// ==========================================
function ProfileStackNavigator() {
    return (
        <ProfileStack.Navigator
            screenOptions={{
                headerShown: true,
                headerStyle: {
                    backgroundColor: '#0f172a',
                },
                headerTintColor: '#fff',
                headerTitleStyle: {
                    fontWeight: 'bold',
                },
            }}
        >
            <ProfileStack.Screen
                name="ProfileMain"
                component={ProfileScreen as any}
                options={{
                    title: 'My Profile',
                }}
            />
            <ProfileStack.Screen
                name="EditProfile"
                component={EditProfileScreen}
                options={{
                    title: 'Edit Profile',
                }}
            />
            <ProfileStack.Screen
                name="Settings"
                component={SettingsScreen}
                options={{
                    title: 'Settings',
                }}
            />
            <ProfileStack.Screen
                name="BadgeDetail"
                component={BadgeDetailScreen}
                options={{
                    title: 'Badge',
                }}
            />
        </ProfileStack.Navigator>
    );
}

// ==========================================
// BOTTOM TAB NAVIGATOR
// ==========================================
export function RootNavigator() {
    return (
        <BottomTab.Navigator
            screenOptions={({ route }: { route: { name: string } }) => ({
                headerShown: false,
                tabBarIcon: ({ focused, color, size }: { focused: boolean; color: string; size: number }) => {
                    let iconName: keyof typeof Ionicons.glyphMap = 'home';

                    if (route.name === 'HomeTab') {
                        iconName = focused ? 'home' : 'home-outline';
                    } else if (route.name === 'TasksTab') {
                        iconName = focused ? 'checkmark-circle' : 'checkmark-circle-outline';
                    } else if (route.name === 'MapTab') {
                        iconName = focused ? 'map' : 'map-outline';
                    } else if (route.name === 'ForumTab') {
                        iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
                    } else if (route.name === 'ProfileTab') {
                        iconName = focused ? 'person' : 'person-outline';
                    }

                    return <Ionicons name={iconName} size={size} color={color} />;
                },
                tabBarActiveTintColor: '#06b6d4',
                tabBarInactiveTintColor: '#64748b',
                tabBarStyle: {
                    backgroundColor: '#0f172a',
                    borderTopColor: '#1e293b',
                    paddingBottom: Platform.OS === 'ios' ? 28 : 8,
                    paddingTop: 8,
                    height: Platform.OS === 'ios' ? 80 : 56,
                },
                tabBarLabelStyle: {
                    fontSize: 12,
                    marginBottom: Platform.OS === 'ios' ? 0 : 4,
                },
            })}
        >
            <BottomTab.Screen
                name="HomeTab"
                component={HomeStackNavigator}
                options={{
                    tabBarLabel: 'Home',
                }}
            />
            <BottomTab.Screen
                name="TasksTab"
                component={TasksStackNavigator}
                options={{
                    tabBarLabel: 'Tasks',
                }}
            />
            <BottomTab.Screen
                name="MapTab"
                component={MapStackNavigator}
                options={{
                    tabBarLabel: 'Map',
                }}
            />
            <BottomTab.Screen
                name="ForumTab"
                component={ForumStackNavigator}
                options={{
                    tabBarLabel: 'Forum',
                }}
            />
            <BottomTab.Screen
                name="ProfileTab"
                component={ProfileStackNavigator}
                options={{
                    tabBarLabel: 'Profile',
                }}
            />
        </BottomTab.Navigator>
    );
}

export default RootNavigator;
