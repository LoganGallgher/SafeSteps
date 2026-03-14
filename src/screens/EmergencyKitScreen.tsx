/**
 * Emergency Kit Builder Minigame
 * Interactive game to build an emergency kit with gamification
 */

import React, { useState, useCallback, useEffect } from 'react';
import {
    View,
    ScrollView,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    Animated,
    Dimensions,
    Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { EmergencyKitScreenProps } from '../navigation/NavigationTypes';
import {
    EMERGENCY_KIT_ITEMS,
    EmergencyKitItem,
    saveEmergencyKit,
    getSavedEmergencyKit,
    calculateKitScore,
    awardPoints,
} from './TasksHelpers';

const { width } = Dimensions.get('window');

const EmergencyKitScreen: React.FC<EmergencyKitScreenProps> = ({ navigation }) => {
    const [items, setItems] = useState<EmergencyKitItem[]>(EMERGENCY_KIT_ITEMS);
    const [showConfetti, setShowConfetti] = useState(false);
    const [completed, setCompleted] = useState(false);
    const [completedScore, setCompletedScore] = useState(0);

    /**
     * Load saved kit on focus
     */
    useFocusEffect(
        useCallback(() => {
            loadSavedKit();
        }, [])
    );

    /**
     * Load saved kit from database
     */
    const loadSavedKit = useCallback(async () => {
        try {
            const savedKit = await getSavedEmergencyKit();
            if (savedKit.length > 0) {
                setItems(savedKit);
            }
        } catch (error) {
            console.error('[EmergencyKit] Error loading saved kit:', error);
        }
    }, []);

    /**
     * Toggle item selection
     */
    const toggleItem = useCallback((itemId: string) => {
        setItems((prev) =>
            prev.map((item) =>
                item.id === itemId ? { ...item, selected: !item.selected } : item
            )
        );
    }, []);

    /**
     * Calculate stats
     */
    const stats = useCallback(() => {
        const selectedCount = items.filter((i) => i.selected).length;
        const essentialSelected = items.filter((i) => i.essential && i.selected).length;
        const essentialTotal = items.filter((i) => i.essential).length;
        const optionalSelected = items.filter((i) => !i.essential && i.selected).length;

        return { selectedCount, essentialSelected, essentialTotal, optionalSelected };
    }, [items]);

    /**
     * Complete kit
     */
    const handleComplete = useCallback(async () => {
        const { essentialSelected, essentialTotal } = stats();

        // Check if all essentials are selected
        if (essentialSelected === essentialTotal) {
            // Check if user already got points today
            const lastKitCompletionKey = 'emergency_kit_last_completion_date';
            const lastCompletionDate = await AsyncStorage.getItem(lastKitCompletionKey);

            const today = new Date().toDateString();
            let pointsAwarded = 0;
            let alreadyEarnedToday = false;

            if (lastCompletionDate === today) {
                // User already earned points today
                alreadyEarnedToday = true;
                Alert.alert(
                    'Already Completed',
                    'You can only earn Emergency Kit points once per day. Come back tomorrow!'
                );
            } else {
                // First completion today - award points
                const score = calculateKitScore(items);
                pointsAwarded = score.score;
                await awardPoints('emergency_kit', pointsAwarded);
                // Save today's date
                await AsyncStorage.setItem(lastKitCompletionKey, today);
                alreadyEarnedToday = false;
            }

            if (!alreadyEarnedToday) {
                setCompleted(true);
                setShowConfetti(true);
                setCompletedScore(pointsAwarded);

                // Save kit
                await saveEmergencyKit(items);

                // Check for badge unlocks
                try {
                    const { checkAndUnlockBadges } = await import('../helpers/BadgeHelpers');
                    await checkAndUnlockBadges('default_user');
                } catch (error) {
                    console.error('[EmergencyKitScreen] Error checking badges:', error);
                }

                // Hide confetti after animation
                setTimeout(() => setShowConfetti(false), 2500);
            }
        }
    }, [stats, items]);

    /**
     * Reset kit
     */
    const handleReset = useCallback(() => {
        setItems(EMERGENCY_KIT_ITEMS);
        setCompleted(false);
        setCompletedScore(0);
    }, []);

    const { selectedCount, essentialSelected, essentialTotal } = stats();
    const kitScore = calculateKitScore(items);
    const allEssentialsSelected = essentialSelected === essentialTotal;

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => (navigation as any).goBack()}>
                        <MaterialIcons name="arrow-back" size={24} color="#06b6d4" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Emergency Kit Builder</Text>
                    <View style={{ width: 24 }} />
                </View>

                {/* Progress Section */}
                <View style={styles.progressSection}>
                    <Text style={styles.sectionTitle}>Your Progress</Text>

                    {/* Progress Bar */}
                    <View style={styles.progressBar}>
                        <Animated.View
                            style={[
                                styles.progressFill,
                                {
                                    width: `${kitScore.percentage}%`,
                                    backgroundColor: getProgressColor(kitScore.percentage),
                                },
                            ]}
                        />
                    </View>

                    <View style={styles.progressStats}>
                        <View style={styles.statItem}>
                            <Text style={styles.statLabel}>Selected Items</Text>
                            <Text style={styles.statValue}>{selectedCount}</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={styles.statLabel}>Essentials</Text>
                            <Text style={[styles.statValue, { color: allEssentialsSelected ? '#34C759' : '#FF3B30' }]}>
                                {essentialSelected}/{essentialTotal}
                            </Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={styles.statLabel}>Kit Score</Text>
                            <Text style={styles.statValue}>{kitScore.score}%</Text>
                        </View>
                    </View>
                </View>

                {/* Items Section */}
                <View style={styles.itemsSection}>
                    <Text style={styles.sectionTitle}>Essential Items</Text>
                    {items
                        .filter((i) => i.essential)
                        .map((item) => (
                            <KitItemCard
                                key={item.id}
                                item={item}
                                onPress={() => toggleItem(item.id)}
                            />
                        ))}

                    <Text style={[styles.sectionTitle, styles.optionalTitle]}>Optional Items (for bonus points)</Text>
                    {items
                        .filter((i) => !i.essential)
                        .map((item) => (
                            <KitItemCard
                                key={item.id}
                                item={item}
                                onPress={() => toggleItem(item.id)}
                            />
                        ))}
                </View>

                {/* Completion Status */}
                {completed && (
                    <View style={styles.completionCard}>
                        <MaterialIcons name="check-circle" size={48} color="#34C759" />
                        <Text style={styles.completionTitle}>Kit Complete!</Text>
                        <Text style={styles.completionScore}>{completedScore} Points Earned</Text>
                        <Text style={styles.completionBadge}>🏅 Emergency Kit Master Badge Unlocked</Text>
                    </View>
                )}

                {/* Action Buttons */}
                <View style={styles.actionButtons}>
                    <TouchableOpacity
                        style={[styles.button, completed && styles.buttonGray]}
                        onPress={handleComplete}
                        disabled={!allEssentialsSelected || completed}
                    >
                        <MaterialIcons
                            name={completed ? 'check' : 'done-all'}
                            size={20}
                            color="#fff"
                        />
                        <Text style={styles.buttonText}>
                            {completed ? 'Completed' : 'Complete Kit'}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.button, styles.buttonSecondary]}
                        onPress={handleReset}
                    >
                        <MaterialIcons name="refresh" size={20} color="#06b6d4" />
                        <Text style={[styles.buttonText, styles.buttonTextSecondary]}>Reset</Text>
                    </TouchableOpacity>
                </View>

                {/* Tips Section */}
                <View style={styles.tipsSection}>
                    <Text style={styles.tipsTitle}>💡 Pro Tips</Text>
                    <Text style={styles.tipsText}>• Essential items must be selected to complete the kit</Text>
                    <Text style={styles.tipsText}>• Optional items give bonus points</Text>
                    <Text style={styles.tipsText}>• Your kit configuration is automatically saved</Text>
                    <Text style={styles.tipsText}>• Consider your local hazards when selecting items</Text>
                </View>

                <View style={styles.bottomSpacing} />
            </ScrollView>
        </SafeAreaView>
    );
};

/**
 * Kit Item Card Component
 */
interface KitItemCardProps {
    item: EmergencyKitItem;
    onPress: () => void;
}

const KitItemCard: React.FC<KitItemCardProps> = ({ item, onPress }) => {
    const scaleAnim = React.useRef(new Animated.Value(1)).current;

    const handlePress = () => {
        Animated.sequence([
            Animated.timing(scaleAnim, {
                toValue: 0.95,
                duration: 100,
                useNativeDriver: true,
            }),
            Animated.timing(scaleAnim, {
                toValue: 1,
                duration: 100,
                useNativeDriver: true,
            }),
        ]).start();
        onPress();
    };

    return (
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <TouchableOpacity
                style={[
                    styles.itemCard,
                    item.selected && styles.itemCardSelected,
                    !item.essential && styles.itemCardOptional,
                ]}
                onPress={handlePress}
                activeOpacity={0.7}
            >
                <View style={styles.itemLeft}>
                    {/* Checkbox */}
                    <View
                        style={[
                            styles.itemCheckbox,
                            item.selected && styles.itemCheckboxSelected,
                        ]}
                    >
                        {item.selected && <MaterialIcons name="check" size={16} color="#fff" />}
                    </View>

                    {/* Item Icon */}
                    <View
                        style={[
                            styles.itemIconContainer,
                            item.selected && styles.itemIconContainerSelected,
                        ]}
                    >
                        <MaterialIcons
                            name={item.icon as any}
                            size={24}
                            color={item.selected ? '#fff' : '#06b6d4'}
                        />
                    </View>

                    {/* Item Info */}
                    <View style={styles.itemInfo}>
                        <View style={styles.itemNameRow}>
                            <Text style={styles.itemName}>{item.name}</Text>
                            {!item.essential && (
                                <View style={styles.bonusTag}>
                                    <Text style={styles.bonusTagText}>+{item.points}</Text>
                                </View>
                            )}
                        </View>
                        <Text style={styles.itemDescription}>{item.description}</Text>
                    </View>
                </View>

                {/* Essential Badge */}
                {item.essential && (
                    <View style={styles.essentialBadge}>
                        <Text style={styles.essentialBadgeText}>Required</Text>
                    </View>
                )}
            </TouchableOpacity>
        </Animated.View>
    );
};

/**
 * Get progress color based on percentage
 */
function getProgressColor(percentage: number): string {
    if (percentage < 33) return '#FF3B30';
    if (percentage < 67) return '#f59e0b';
    return '#34C759';
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f172a',
    },
    header: {
        paddingHorizontal: 20,
        paddingVertical: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#1e293b',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    progressSection: {
        paddingHorizontal: 20,
        paddingVertical: 20,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 12,
    },
    optionalTitle: {
        marginTop: 24,
    },
    progressBar: {
        height: 12,
        backgroundColor: '#334155',
        borderRadius: 6,
        overflow: 'hidden',
        marginBottom: 16,
    },
    progressFill: {
        height: '100%',
        borderRadius: 6,
    },
    progressStats: {
        flexDirection: 'row',
        gap: 12,
    },
    statItem: {
        flex: 1,
        backgroundColor: '#1e293b',
        borderRadius: 10,
        padding: 12,
        alignItems: 'center',
    },
    statLabel: {
        fontSize: 11,
        color: '#94a3b8',
        marginBottom: 6,
    },
    statValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#06b6d4',
    },
    itemsSection: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    itemCard: {
        backgroundColor: '#1e293b',
        borderRadius: 12,
        padding: 14,
        marginBottom: 10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderLeftWidth: 3,
        borderLeftColor: '#334155',
    },
    itemCardSelected: {
        backgroundColor: '#1e293b',
        borderLeftColor: '#34C759',
    },
    itemCardOptional: {
        opacity: 0.85,
    },
    itemLeft: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    itemCheckbox: {
        width: 24,
        height: 24,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: '#334155',
        justifyContent: 'center',
        alignItems: 'center',
    },
    itemCheckboxSelected: {
        backgroundColor: '#34C759',
        borderColor: '#34C759',
    },
    itemIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: '#06b6d420',
        justifyContent: 'center',
        alignItems: 'center',
    },
    itemIconContainerSelected: {
        backgroundColor: '#34C75960',
    },
    itemInfo: {
        flex: 1,
    },
    itemNameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 4,
    },
    itemName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
        flex: 1,
    },
    bonusTag: {
        backgroundColor: '#f59e0b',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
    },
    bonusTagText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#fff',
    },
    itemDescription: {
        fontSize: 12,
        color: '#94a3b8',
    },
    essentialBadge: {
        backgroundColor: '#ef4444',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 10,
    },
    essentialBadgeText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#fff',
    },
    completionCard: {
        marginHorizontal: 20,
        marginVertical: 20,
        paddingHorizontal: 20,
        paddingVertical: 24,
        backgroundColor: '#1e293b',
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#34C759',
        alignItems: 'center',
    },
    completionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#34C759',
        marginTop: 12,
    },
    completionScore: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#f59e0b',
        marginTop: 8,
    },
    completionBadge: {
        fontSize: 14,
        color: '#cbd5e1',
        marginTop: 12,
    },
    actionButtons: {
        paddingHorizontal: 20,
        gap: 10,
        marginBottom: 20,
    },
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        borderRadius: 10,
        backgroundColor: '#06b6d4',
        gap: 8,
    },
    buttonGray: {
        backgroundColor: '#334155',
    },
    buttonSecondary: {
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderColor: '#06b6d4',
    },
    buttonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },
    buttonTextSecondary: {
        color: '#06b6d4',
    },
    tipsSection: {
        marginHorizontal: 20,
        marginBottom: 20,
        paddingHorizontal: 16,
        paddingVertical: 14,
        backgroundColor: '#1e293b',
        borderRadius: 10,
        borderLeftWidth: 3,
        borderLeftColor: '#06b6d4',
    },
    tipsTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 8,
    },
    tipsText: {
        fontSize: 12,
        color: '#cbd5e1',
        marginBottom: 6,
    },
    bottomSpacing: {
        height: 20,
    },
});

export default EmergencyKitScreen;
