/**
 * Task Item Component
 * Reusable component for displaying a single task
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import type { Task, TaskCategory } from './TasksHelpers';

interface TaskItemProps {
    task: Task;
    onPress: () => void;
}

const CATEGORY_COLORS: Record<TaskCategory, string> = {
    flood: '#3b82f6',
    earthquake: '#ef4444',
    hurricane: '#f59e0b',
    fire: '#dc2626',
    general: '#06b6d4',
};

const CATEGORY_ICONS: Record<TaskCategory, string> = {
    flood: 'water-drop',
    earthquake: 'location-on',
    hurricane: 'cloud',
    fire: 'local-fire-department',
    general: 'assignment',
};

const TaskItem: React.FC<TaskItemProps> = ({ task, onPress }) => {
    const categoryColor = CATEGORY_COLORS[task.category];
    const categoryIcon = CATEGORY_ICONS[task.category];

    return (
        <TouchableOpacity
            style={[styles.container, task.completed && styles.containerCompleted]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <View style={styles.leftSection}>
                {/* Checkbox/Status */}
                <View
                    style={[
                        styles.checkbox,
                        task.completed && styles.checkboxCompleted,
                        { borderColor: categoryColor, backgroundColor: task.completed ? categoryColor : 'transparent' },
                    ]}
                >
                    {task.completed && <MaterialIcons name="check" size={16} color="#fff" />}
                </View>

                {/* Task Info */}
                <View style={styles.infoSection}>
                    <Text style={[styles.taskName, task.completed && styles.taskNameCompleted]}>
                        {task.name}
                    </Text>
                    <Text style={styles.taskDescription} numberOfLines={1}>
                        {task.description}
                    </Text>
                </View>
            </View>

            {/* Right Section */}
            <View style={styles.rightSection}>
                {/* Points Badge */}
                <View style={[styles.pointsBadge, { backgroundColor: categoryColor }]}>
                    <MaterialIcons name="star" size={14} color="#fff" />
                    <Text style={styles.pointsText}>{task.points}</Text>
                </View>

                {/* Category Icon */}
                <View style={[styles.categoryIcon, { backgroundColor: `${categoryColor}20` }]}>
                    <MaterialIcons name={categoryIcon as any} size={16} color={categoryColor} />
                </View>

                {/* Chevron */}
                <MaterialIcons name="chevron-right" size={20} color="#334155" />
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#1e293b',
        borderRadius: 12,
        padding: 14,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderLeftWidth: 3,
        borderLeftColor: '#06b6d4',
        opacity: 1,
    },
    containerCompleted: {
        opacity: 0.6,
        borderLeftColor: '#34C759',
    },
    leftSection: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 6,
        borderWidth: 2,
        justifyContent: 'center',
        alignItems: 'center',
        borderColor: '#06b6d4',
    },
    checkboxCompleted: {
        backgroundColor: '#34C759',
        borderColor: '#34C759',
    },
    infoSection: {
        flex: 1,
    },
    taskName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 4,
    },
    taskNameCompleted: {
        color: '#94a3b8',
        textDecorationLine: 'line-through',
    },
    taskDescription: {
        fontSize: 12,
        color: '#94a3b8',
    },
    rightSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    pointsBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 4,
    },
    pointsText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#fff',
    },
    categoryIcon: {
        width: 32,
        height: 32,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default TaskItem;
