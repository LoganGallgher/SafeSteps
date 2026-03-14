/**
 * Forum Screen
 * View and create forum posts for community discussions
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    FlatList,
    TextInput,
    ActivityIndicator,
    RefreshControl,
    Alert,
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import type { ForumScreenProps } from '../navigation/NavigationTypes';
import { getAllPosts, searchPosts, seedPosts, type ForumPost } from './ForumHelpers';

const ForumScreen: React.FC<ForumScreenProps> = ({ navigation }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [posts, setPosts] = useState<ForumPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const loadPosts = async () => {
        try {
            setLoading(true);
            const loadedPosts = await getAllPosts();
            setPosts(loadedPosts);
        } catch (error) {
            console.error('Failed to load posts:', error);
            Alert.alert('Error', 'Failed to load forum posts');
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        await loadPosts();
        setRefreshing(false);
    };

    const handleSearch = async (query: string) => {
        setSearchQuery(query);
        if (query.trim()) {
            try {
                const results = await searchPosts(query);
                setPosts(results);
            } catch (error) {
                console.error('Search failed:', error);
            }
        } else {
            loadPosts();
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadPosts();
        }, [])
    );

    const filteredPosts = posts;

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

    const renderPostItem = ({ item }: { item: ForumPost }) => (
        <TouchableOpacity
            style={styles.postCard}
            onPress={() => navigation.navigate('ViewPost', { postId: item.id })}
        >
            <View style={styles.postHeader}>
                <View style={styles.postTitleContainer}>
                    <View
                        style={[
                            styles.categoryBadge,
                            { backgroundColor: getCategoryColor(item.category) },
                        ]}
                    >
                        <Text style={styles.categoryText}>
                            {item.category.charAt(0).toUpperCase()}
                        </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.postTitle} numberOfLines={2}>
                            {item.title}
                        </Text>
                        <Text style={styles.postMeta}>
                            by {item.authorName} • {new Date(item.createdAt).toLocaleDateString('en-US', { timeZone: 'Asia/Singapore' })}
                        </Text>
                    </View>
                </View>
            </View>

            <View style={styles.postStats}>
                <View style={styles.stat}>
                    <MaterialIcons name="chat-bubble-outline" size={14} color="#94a3b8" />
                    <Text style={styles.statText}>{item.comments} comments</Text>
                </View>
                <View style={styles.stat}>
                    <MaterialIcons name="favorite" size={14} color="#94a3b8" />
                    <Text style={styles.statText}>{item.likes} likes</Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            {/* Header with Create Post Button */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Community Forum</Text>
                <TouchableOpacity
                    style={styles.createButton}
                    onPress={() => navigation.navigate('CreatePost')}
                >
                    <Ionicons name="add" size={24} color="#fff" />
                </TouchableOpacity>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <MaterialIcons name="search" size={20} color="#94a3b8" />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search posts..."
                    placeholderTextColor="#64748b"
                    value={searchQuery}
                    onChangeText={handleSearch}
                />
                {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={() => handleSearch('')}>
                        <MaterialIcons name="close" size={20} color="#94a3b8" />
                    </TouchableOpacity>
                )}
            </View>

            {/* Loading State */}
            {loading && (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#06b6d4" />
                    <Text style={styles.loadingText}>Loading posts...</Text>
                </View>
            )}

            {/* Posts List */}
            {!loading && filteredPosts.length > 0 ? (
                <FlatList
                    data={filteredPosts}
                    renderItem={renderPostItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContainer}
                    scrollEnabled={true}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={handleRefresh}
                            tintColor="#06b6d4"
                            colors={['#06b6d4']}
                        />
                    }
                />
            ) : !loading ? (
                <View style={styles.emptyState}>
                    <MaterialIcons name="chat-bubble-outline" size={48} color="#94a3b8" />
                    <Text style={styles.emptyText}>No posts found</Text>
                    <Text style={styles.emptySubText}>
                        {searchQuery.trim() ? 'Try a different search term' : 'Be the first to post!'}
                    </Text>
                </View>
            ) : null}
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
        fontSize: 20,
        fontWeight: '700',
        color: '#fff',
    },
    createButton: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: '#06b6d4',
        justifyContent: 'center',
        alignItems: 'center',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1e293b',
        marginHorizontal: 16,
        marginVertical: 12,
        paddingHorizontal: 12,
        borderRadius: 8,
        gap: 8,
    },
    searchInput: {
        flex: 1,
        height: 40,
        color: '#fff',
        fontSize: 14,
    },
    listContainer: {
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    postCard: {
        backgroundColor: '#1e293b',
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
    },
    postHeader: {
        marginBottom: 12,
    },
    postTitleContainer: {
        flexDirection: 'row',
        gap: 8,
    },
    categoryBadge: {
        width: 32,
        height: 32,
        borderRadius: 6,
        justifyContent: 'center',
        alignItems: 'center',
    },
    categoryText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#fff',
    },
    postTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 4,
    },
    postMeta: {
        fontSize: 12,
        color: '#94a3b8',
    },
    postStats: {
        flexDirection: 'row',
        gap: 16,
        borderTopWidth: 1,
        borderTopColor: '#334155',
        paddingTop: 8,
    },
    stat: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    statText: {
        fontSize: 11,
        color: '#cbd5e1',
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#cbd5e1',
        marginTop: 12,
    },
    emptySubText: {
        fontSize: 13,
        color: '#94a3b8',
        marginTop: 4,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 40,
    },
    loadingText: {
        marginTop: 12,
        color: '#94a3b8',
        fontSize: 13,
    },
});

export default ForumScreen;
