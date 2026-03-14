/**
 * Task Detail Screen
 * View full task details and mark as complete
 */

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import type { TasksStackScreenProps } from '../navigation/NavigationTypes';
import { getUserTasks, completeTask } from '../database/DatabaseHelpers';

type TaskDetailScreenProps = TasksStackScreenProps<'TaskDetail'>;

interface TaskDetail {
    task_id: string;
    task_name: string;
    task_description: string;
    category: 'flood' | 'earthquake' | 'hurricane' | 'fire' | 'general';
    points_reward: number;
    is_completed: number;
    completed_date?: string;
    created_at?: string;
}

const TaskDetailScreen: React.FC<TaskDetailScreenProps> = ({
    route,
    navigation,
}) => {
    const { taskId } = route.params;
    const [task, setTask] = useState<TaskDetail | null>(null);
    const [isCompleted, setIsCompleted] = useState(false);
    const [loading, setLoading] = useState(true);
    const [completing, setCompleting] = useState(false);

    useEffect(() => {
        loadTaskDetails();
    }, [taskId]);

    const loadTaskDetails = async () => {
        try {
            setLoading(true);
            const tasks = await getUserTasks('default_user');
            const currentTask = tasks.find((t) => t.task_id === taskId);
            if (currentTask) {
                setTask(currentTask);
                setIsCompleted(currentTask.is_completed === 1);
            }
        } catch (error) {
            console.error('Error loading task details:', error);
        } finally {
            setLoading(false);
        }
    };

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
            case 'general':
                return '#06b6d4';
            default:
                return '#64748b';
        }
    };

    const handleCompleteTask = async () => {
        if (!task) return;

        Alert.alert(
            'Complete Task',
            `You will earn ${task.points_reward} points for completing this task.`,
            [
                { text: 'Cancel', onPress: () => { } },
                {
                    text: 'Complete',
                    onPress: async () => {
                        try {
                            setCompleting(true);
                            await completeTask(task.task_id);
                            setIsCompleted(true);
                            Alert.alert(
                                'Success!',
                                `Task completed! You earned ${task.points_reward} points.`,
                                [
                                    {
                                        text: 'OK',
                                        onPress: () => navigation.goBack(),
                                    },
                                ]
                            );
                        } catch (error) {
                            console.error('Error completing task:', error);
                            Alert.alert('Error', 'Failed to complete task. Please try again.');
                        } finally {
                            setCompleting(false);
                        }
                    },
                },
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <MaterialIcons name="chevron-left" size={28} color="#06b6d4" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Task Details</Text>
                <View style={{ width: 28 }} />
            </View>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#06b6d4" />
                </View>
            ) : !task ? (
                <View style={styles.loadingContainer}>
                    <Text style={styles.errorText}>Task not found</Text>
                </View>
            ) : (
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Task Header */}
                    <View style={styles.taskHeader}>
                        <View style={styles.badgesContainer}>
                            <View
                                style={[
                                    styles.badge,
                                    { backgroundColor: getCategoryColor(task.category) },
                                ]}
                            >
                                <Text style={styles.badgeText}>
                                    {task.category.toUpperCase()}
                                </Text>
                            </View>
                            {isCompleted && (
                                <View
                                    style={[
                                        styles.badge,
                                        { backgroundColor: '#10b981' },
                                    ]}
                                >
                                    <Text style={styles.badgeText}>✓ COMPLETED</Text>
                                </View>
                            )}
                        </View>

                        <Text style={styles.taskTitle}>{task.task_name}</Text>

                        <View style={styles.rewardContainer}>
                            <MaterialIcons name="star" size={20} color="#f59e0b" />
                            <Text style={styles.rewardText}>+{task.points_reward} points</Text>
                        </View>
                    </View>

                    {/* Description */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Overview</Text>
                        <Text style={styles.description}>{task.task_description}</Text>
                    </View>

                    {/* Related Guide */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Learn More</Text>
                        <TouchableOpacity
                            style={styles.guideLink}
                            onPress={() => {
                                // Navigate to related guide based on task category
                                const guideMap: Record<string, string> = {
                                    flood: 'Flood Guide',
                                    earthquake: 'Earthquake Guide',
                                    hurricane: 'Hurricane Guide',
                                    fire: 'Fire Safety Guide',
                                    general: 'General Preparedness',
                                };
                                (navigation as any).navigate('HomeTab', {
                                    screen: 'Guides',
                                    params: { category: task.category },
                                });
                            }}
                        >
                            <MaterialIcons name="book" size={20} color="#06b6d4" />
                            <View style={styles.guideLinkContent}>
                                <Text style={styles.guideLinkTitle}>
                                    Read related guide for {task.category} safety
                                </Text>
                                <Text style={styles.guideLinkDescription}>
                                    Get detailed instructions on how to complete this task
                                </Text>
                            </View>
                            <MaterialIcons name="chevron-right" size={20} color="#94a3b8" />
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            )}

            {/* Complete Button */}
            {!isCompleted && (
                <View style={styles.bottomAction}>
                    <TouchableOpacity
                        style={styles.completeButton}
                        onPress={handleCompleteTask}
                        disabled={completing}
                    >
                        {completing ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <>
                                <MaterialIcons name="check" size={20} color="#fff" />
                                <Text style={styles.completeButtonText}>Mark as Complete</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            )}

            {isCompleted && (
                <View style={styles.bottomAction}>
                    <View style={styles.completedBanner}>
                        <MaterialIcons name="check-circle" size={20} color="#10b981" />
                        <Text style={styles.completedText}>Task Completed!</Text>
                    </View>
                </View>
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f172a',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorText: {
        fontSize: 16,
        color: '#ef4444',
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
    scrollContent: {
        paddingBottom: 24,
    },
    taskHeader: {
        paddingHorizontal: 16,
        paddingVertical: 20,
        backgroundColor: '#1e293b',
        marginHorizontal: 16,
        marginTop: 12,
        borderRadius: 12,
    },
    badgesContainer: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 12,
    },
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
    },
    badgeText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#fff',
    },
    taskTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#fff',
        marginBottom: 12,
    },
    rewardContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    rewardText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#f59e0b',
    },
    infoGrid: {
        flexDirection: 'row',
        gap: 12,
        paddingHorizontal: 16,
        marginTop: 12,
    },
    infoCard: {
        flex: 1,
        backgroundColor: '#1e293b',
        borderRadius: 8,
        padding: 12,
        alignItems: 'center',
    },
    infoLabel: {
        fontSize: 11,
        color: '#94a3b8',
        marginTop: 6,
        marginBottom: 2,
    },
    infoValue: {
        fontSize: 13,
        fontWeight: '600',
        color: '#fff',
    },
    section: {
        paddingHorizontal: 16,
        marginTop: 20,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
        marginBottom: 12,
    },
    description: {
        fontSize: 14,
        color: '#cbd5e1',
        lineHeight: 20,
    },
    stepItem: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 12,
        alignItems: 'flex-start',
    },
    stepNumber: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#06b6d4',
        justifyContent: 'center',
        alignItems: 'center',
    },
    stepNumberText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0f172a',
    },
    stepText: {
        flex: 1,
        fontSize: 13,
        color: '#cbd5e1',
        marginTop: 2,
    },
    tipItem: {
        flexDirection: 'row',
        gap: 8,
        backgroundColor: '#1e293b',
        padding: 10,
        borderRadius: 6,
        marginBottom: 8,
        alignItems: 'flex-start',
    },
    tipText: {
        fontSize: 12,
        color: '#cbd5e1',
        flex: 1,
        marginTop: 2,
    },
    guideLink: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1e293b',
        borderRadius: 12,
        padding: 14,
        gap: 12,
        borderLeftWidth: 3,
        borderLeftColor: '#06b6d4',
    },
    guideLinkContent: {
        flex: 1,
    },
    guideLinkTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 4,
    },
    guideLinkDescription: {
        fontSize: 12,
        color: '#94a3b8',
    },
    bottomAction: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: '#1e293b',
        backgroundColor: '#0f172a',
    },
    completeButton: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#06b6d4',
        paddingVertical: 12,
        borderRadius: 8,
    },
    completeButtonText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#fff',
    },
    completedBanner: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#1e293b',
        paddingVertical: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#10b981',
    },
    completedText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#10b981',
    },
});

export default TaskDetailScreen;
