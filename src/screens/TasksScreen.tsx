/**
 * Tasks Screen
 * List of preparedness tasks with categories and completion status
 */

import React, { useState, useEffect } from 'react';
import {
    View,
    ScrollView,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    FlatList,
    ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import type { TasksScreenProps } from '../navigation/NavigationTypes';
import { getUserTasks, createTask } from '../database/DatabaseHelpers';

interface Task {
    task_id: string;
    task_name: string;
    task_description: string;
    category: 'flood' | 'earthquake' | 'hurricane' | 'fire' | 'general';
    points_reward: number;
    is_completed: number;
    completed_date?: string;
}

const TasksScreen: React.FC<TasksScreenProps> = ({ navigation }) => {
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);

    // Load tasks when screen is focused (dynamic updates)
    useFocusEffect(
        React.useCallback(() => {
            loadTasks();
        }, [])
    );

    const loadTasks = async () => {
        try {
            setLoading(true);
            let allTasks = await getUserTasks('default_user');

            // If no tasks exist, seed with sample tasks
            if (!allTasks || allTasks.length === 0) {
                console.log('No tasks found, seeding sample tasks...');
                await seedSampleTasks();
                allTasks = await getUserTasks('default_user');
            }

            setTasks(allTasks);
        } catch (error) {
            console.error('Error loading tasks:', error);
        } finally {
            setLoading(false);
        }
    };

    const seedSampleTasks = async () => {
        const sampleTasks = [
            {
                name: 'Build Emergency Kit',
                description: 'Gather essential supplies for emergencies',
                category: 'general' as const,
                points: 25,
            },
            {
                name: 'Create Evacuation Plan',
                description: 'Plan escape routes for your family',
                category: 'general' as const,
                points: 30,
            },
            {
                name: 'Learn Flood Safety',
                description: 'Understand flood safety measures and preparation',
                category: 'flood' as const,
                points: 20,
            },
            {
                name: 'Master Drop, Cover, Hold On',
                description: 'Learn earthquake safety techniques',
                category: 'earthquake' as const,
                points: 25,
            },
            {
                name: 'Prepare for Hurricane Season',
                description: 'Get ready for hurricane preparedness',
                category: 'hurricane' as const,
                points: 30,
            },
            {
                name: 'Wildfire Evacuation Plan',
                description: 'Create a plan for wildfire scenarios',
                category: 'fire' as const,
                points: 25,
            },
            {
                name: 'First Aid Certification',
                description: 'Learn basic first aid skills',
                category: 'general' as const,
                points: 35,
            },
            {
                name: 'Secure Heavy Furniture',
                description: 'Secure furniture to prevent injury',
                category: 'earthquake' as const,
                points: 15,
            },
        ];

        try {
            for (const task of sampleTasks) {
                await createTask(
                    'default_user',
                    task.name,
                    task.description,
                    task.category,
                    task.points
                );
            }
            console.log('✅ Sample tasks created successfully');
        } catch (error) {
            console.error('Error seeding tasks:', error);
        }
    };

    const categories = ['all', 'general', 'flood', 'earthquake', 'hurricane', 'fire'];

    const filteredTasks =
        selectedCategory === 'all'
            ? tasks
            : tasks.filter((t) => t.category === selectedCategory);

    const getCategoryColor = (category: string) => {
        switch (category) {
            case 'flood':
                return '#3b82f6';
            case 'earthquake':
                return '#ef4444';
            case 'hurricane':
                return '#f59e0b';
            case 'fire':
                return '#dc2626';
            default:
                return '#06b6d4';
        }
    };

    const renderTaskItem = ({ item }: { item: Task }) => (
        <TouchableOpacity
            style={[styles.taskCard, item.is_completed === 1 && styles.taskCardCompleted]}
            onPress={() => navigation.navigate('TaskDetail', { taskId: item.task_id })}
        >
            <View style={styles.taskHeader}>
                <View>
                    <Text style={[styles.taskName, item.is_completed === 1 && styles.taskNameCompleted]}>
                        {item.task_name}
                    </Text>
                    <Text style={styles.taskDescription}>{item.task_description}</Text>
                </View>
                {item.is_completed === 1 && (
                    <MaterialIcons name="check-circle" size={24} color="#10b981" />
                )}
            </View>
            <View style={styles.taskFooter}>
                <View
                    style={[
                        styles.categoryBadge,
                        { backgroundColor: getCategoryColor(item.category) },
                    ]}
                >
                    <Text style={styles.categoryText}>{item.category}</Text>
                </View>
                <View style={styles.pointsBadge}>
                    <MaterialIcons name="star" size={14} color="#f59e0b" />
                    <Text style={styles.pointsText}>{item.points_reward}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#06b6d4" />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Category Filter */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesContainer}>
                {categories.map((category) => (
                    <TouchableOpacity
                        key={category}
                        style={[
                            styles.categoryFilter,
                            selectedCategory === category && styles.categoryFilterActive,
                        ]}
                        onPress={() => setSelectedCategory(category)}
                    >
                        <Text
                            style={[
                                styles.categoryFilterText,
                                selectedCategory === category && styles.categoryFilterTextActive,
                            ]}
                        >
                            {category.charAt(0).toUpperCase() + category.slice(1)}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Emergency Kit Builder Button */}
            <TouchableOpacity
                style={styles.kitButton}
                onPress={() => navigation.navigate('EmergencyKit')}
            >
                <MaterialIcons name="backpack" size={20} color="#fff" />
                <Text style={styles.kitButtonText}>Emergency Kit Builder</Text>
            </TouchableOpacity>

            {/* Tasks List */}
            {filteredTasks.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <MaterialIcons name="assignment" size={64} color="#64748b" />
                    <Text style={styles.emptyText}>No tasks in this category</Text>
                </View>
            ) : (
                <FlatList
                    data={filteredTasks}
                    renderItem={renderTaskItem}
                    keyExtractor={(item) => item.task_id}
                    contentContainerStyle={styles.listContainer}
                    scrollEnabled={true}
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f172a',
    },
    categoriesContainer: {
        paddingHorizontal: 12,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#1e293b',
    },
    categoryFilter: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        marginHorizontal: 4,
        backgroundColor: '#1e293b',
        borderRadius: 20,
        minWidth: 70,
        alignItems: 'center',
        justifyContent: 'center',
    },
    categoryFilterActive: {
        backgroundColor: '#06b6d4',
    },
    categoryFilterText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#94a3b8',
    },
    categoryFilterTextActive: {
        color: '#fff',
    },
    kitButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: 16,
        marginVertical: 12,
        paddingVertical: 12,
        backgroundColor: '#8b5cf6',
        borderRadius: 8,
        gap: 8,
    },
    kitButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    listContainer: {
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    taskCard: {
        backgroundColor: '#1e293b',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#06b6d4',
    },
    taskHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    taskName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 4,
    },
    taskDescription: {
        fontSize: 12,
        color: '#94a3b8',
    },
    taskFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    categoryBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    categoryText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#fff',
    },
    pointsBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#334155',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
        gap: 4,
    },
    pointsText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#f59e0b',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 16,
        color: '#94a3b8',
        marginTop: 12,
    },
    taskCardCompleted: {
        opacity: 0.7,
        borderLeftColor: '#10b981',
    },
    taskNameCompleted: {
        color: '#94a3b8',
        textDecorationLine: 'line-through',
    },
});

export default TasksScreen;
