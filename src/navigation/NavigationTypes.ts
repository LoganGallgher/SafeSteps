/**
 * Navigation Types and Interfaces
 * Defines TypeScript types for all screens and navigation params
 */

import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

// Home Stack Navigator
export type HomeStackParamList = {
    HomeMain: undefined;
};

// Tasks Stack Navigator
export type TasksStackParamList = {
    TasksMain: undefined;
    EmergencyKit: undefined;
    TaskDetail: { taskId: string };
};

// Map Stack Navigator
export type MapStackParamList = {
    MapMain: undefined;
    ResourceDetail: { resourceId: string };
};

// Forum Stack Navigator
export type ForumStackParamList = {
    ForumMain: undefined;
    ViewPost: { postId: string };
    CreatePost: undefined;
};

// Profile Stack Navigator
export type ProfileStackParamList = {
    ProfileMain: undefined;
    Settings: undefined;
    EditProfile: undefined;
    BadgeDetail: { badgeId: string };
};

// Bottom Tab Navigator
export type BottomTabParamList = {
    HomeTab: NavigatorScreenParams<HomeStackParamList>;
    TasksTab: NavigatorScreenParams<TasksStackParamList>;
    MapTab: NavigatorScreenParams<MapStackParamList>;
    ForumTab: NavigatorScreenParams<ForumStackParamList>;
    ProfileTab: NavigatorScreenParams<ProfileStackParamList>;
};

// Root Navigator (if needed for login/auth flow)
export type RootStackParamList = {
    MainApp: NavigatorScreenParams<BottomTabParamList>;
};

// ==========================================
// Main Tab Screen Props
// ==========================================
export type HomeScreenProps = CompositeScreenProps<
    BottomTabScreenProps<BottomTabParamList, 'HomeTab'>,
    NativeStackScreenProps<HomeStackParamList>
>;

export type TasksScreenProps = CompositeScreenProps<
    BottomTabScreenProps<BottomTabParamList, 'TasksTab'>,
    NativeStackScreenProps<TasksStackParamList>
>;

export type MapScreenProps = CompositeScreenProps<
    BottomTabScreenProps<BottomTabParamList, 'MapTab'>,
    NativeStackScreenProps<MapStackParamList>
>;

export type ForumScreenProps = CompositeScreenProps<
    BottomTabScreenProps<BottomTabParamList, 'ForumTab'>,
    NativeStackScreenProps<ForumStackParamList>
>;

export type ProfileScreenProps = CompositeScreenProps<
    BottomTabScreenProps<BottomTabParamList, 'ProfileTab'>,
    NativeStackScreenProps<ProfileStackParamList>
>;

// ==========================================
// Stack Screen Props (for sub-screens)
// ==========================================
export type HomeStackScreenProps<T extends keyof HomeStackParamList> = NativeStackScreenProps<
    HomeStackParamList,
    T
>;

export type TasksStackScreenProps<T extends keyof TasksStackParamList> = NativeStackScreenProps<
    TasksStackParamList,
    T
>;

export type MapStackScreenProps<T extends keyof MapStackParamList> = NativeStackScreenProps<
    MapStackParamList,
    T
>;

export type ForumStackScreenProps<T extends keyof ForumStackParamList> = NativeStackScreenProps<
    ForumStackParamList,
    T
>;

export type ProfileStackScreenProps<T extends keyof ProfileStackParamList> = NativeStackScreenProps<
    ProfileStackParamList,
    T
>;

// ==========================================
// Individual Screen Props (for specific sub-screens)
// ==========================================
export type EmergencyKitScreenProps = NativeStackScreenProps<
    TasksStackParamList,
    'EmergencyKit'
>;

export type TaskDetailScreenProps = NativeStackScreenProps<
    TasksStackParamList,
    'TaskDetail'
>;

export type ViewPostScreenProps = NativeStackScreenProps<
    ForumStackParamList,
    'ViewPost'
>;

export type CreatePostScreenProps = NativeStackScreenProps<
    ForumStackParamList,
    'CreatePost'
>;

export type ResourceDetailScreenProps = NativeStackScreenProps<
    MapStackParamList,
    'ResourceDetail'
>;

export type SettingsScreenProps = NativeStackScreenProps<
    ProfileStackParamList,
    'Settings'
>;

export type EditProfileScreenProps = NativeStackScreenProps<
    ProfileStackParamList,
    'EditProfile'
>;

export type BadgeDetailScreenProps = NativeStackScreenProps<
    ProfileStackParamList,
    'BadgeDetail'
>;

