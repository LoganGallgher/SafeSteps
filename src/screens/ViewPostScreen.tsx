/**
 * View Post Screen
 * View forum post details and comments
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TextInput,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import type { ForumStackScreenProps } from '../navigation/NavigationTypes';
import { getPostById, addComment, getComments, addLike, getUserLikesForPost, type ForumPost, type ForumComment } from './ForumHelpers';

type ViewPostScreenProps = ForumStackScreenProps<'ViewPost'>;

const ViewPostScreen: React.FC<ViewPostScreenProps> = ({ route, navigation }) => {
    const { postId } = route.params;
    const [commentText, setCommentText] = useState('');
    const [authorName, setAuthorName] = useState('');
    const [post, setPost] = useState<ForumPost | null>(null);
    const [comments, setComments] = useState<ForumComment[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [userHasLiked, setUserHasLiked] = useState(false);

    const loadPostData = async () => {
        try {
            setLoading(true);
            const postData = await getPostById(postId);
            if (postData) {
                setPost(postData);
                const commentsData = await getComments(postId);
                setComments(commentsData);

                // Check if user has liked this post
                const hasLiked = await getUserLikesForPost(postId, 'default_user');
                setUserHasLiked(hasLiked);
            } else {
                Alert.alert('Error', 'Post not found');
                navigation.goBack();
            }
        } catch (error) {
            console.error('Failed to load post:', error);
            Alert.alert('Error', 'Failed to load post data');
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadPostData();
        }, [postId])
    );

    const handleAddComment = async () => {
        if (commentText.trim().length === 0) {
            Alert.alert('Missing Comment', 'Please enter a comment');
            return;
        }
        if (authorName.trim().length === 0) {
            Alert.alert('Missing Name', 'Please enter your name');
            return;
        }

        try {
            setSubmitting(true);
            await addComment(postId, commentText.trim(), authorName.trim(), 'default_user');
            setCommentText('');
            setAuthorName('');
            // Reload comments
            const updatedComments = await getComments(postId);
            setComments(updatedComments);
            Alert.alert('Success', 'Comment added successfully!');
        } catch (error) {
            console.error('Failed to add comment:', error);
            Alert.alert('Error', 'Failed to add comment. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleLike = async () => {
        try {
            const wasLiked = await addLike(postId, 'default_user');
            // Toggle the state - if wasLiked is true, user just liked; if false, user just unliked
            setUserHasLiked(!userHasLiked);

            // Reload post to get updated likes count
            const updatedPost = await getPostById(postId);
            if (updatedPost) {
                setPost(updatedPost);
            }
        } catch (error) {
            console.error('Failed to toggle like:', error);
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

    const renderCommentItem = ({ item }: { item: ForumComment }) => (
        <View style={styles.commentItem}>
            <View style={styles.commentAvatar}>
                <MaterialIcons name="account-circle" size={32} color="#06b6d4" />
            </View>
            <View style={styles.commentContent}>
                <View style={styles.commentHeader}>
                    <Text style={styles.commentAuthor}>{item.authorName}</Text>
                    <Text style={styles.commentTime}>{new Date(item.createdAt).toLocaleDateString('en-US', { timeZone: 'Asia/Singapore' })}</Text>
                </View>
                <Text style={styles.commentText}>{item.content}</Text>
            </View>
        </View>
    );

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <MaterialIcons name="chevron-left" size={28} color="#06b6d4" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Post Details</Text>
                    <View style={{ width: 28 }} />
                </View>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#06b6d4" />
                    <Text style={styles.loadingText}>Loading post...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (!post) {
        return null;
    }

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={80}
        >
            <SafeAreaView style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <MaterialIcons name="chevron-left" size={28} color="#06b6d4" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Post Details</Text>
                    <View style={{ width: 28 }} />
                </View>

                <ScrollView
                    style={styles.scrollContent}
                    contentContainerStyle={styles.scrollContentPadding}
                >
                    {/* Post Content */}
                    <View style={styles.postContent}>
                        <View
                            style={[
                                styles.categoryBadge,
                                { backgroundColor: getCategoryColor(post.category) },
                            ]}
                        >
                            <Text style={styles.categoryText}>
                                {post.category.toUpperCase()}
                            </Text>
                        </View>

                        <Text style={styles.postTitle}>{post.title}</Text>

                        <View style={styles.postMeta}>
                            <Text style={styles.metaText}>{post.authorName}</Text>
                            <Text style={styles.metaSeparator}>•</Text>
                            <Text style={styles.metaText}>{new Date(post.createdAt).toLocaleDateString('en-US', { timeZone: 'Asia/Singapore' })}</Text>
                        </View>

                        <Text style={styles.postBody}>{post.content}</Text>

                        {/* Post Stats */}
                        <View style={styles.postStats}>
                            <TouchableOpacity
                                style={styles.statItem}
                                onPress={handleLike}
                            >
                                <MaterialIcons
                                    name={userHasLiked ? "favorite" : "favorite-outline"}
                                    size={16}
                                    color={userHasLiked ? "#ef4444" : "#94a3b8"}
                                />
                                <Text style={styles.statText}>
                                    {post.likes}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Comments Section */}
                    <View style={styles.commentsSection}>
                        <Text style={styles.commentsTitle}>
                            Replies ({comments.length})
                        </Text>
                        <FlatList
                            data={comments}
                            renderItem={renderCommentItem}
                            keyExtractor={(item) => item.id}
                            scrollEnabled={false}
                            ItemSeparatorComponent={() => <View style={styles.commentDivider} />}
                        />
                    </View>
                </ScrollView>

                {/* Comment Input */}
                <View style={styles.commentInputContainer}>
                    <View style={styles.commentInputWrapper}>
                        <TextInput
                            style={styles.nameInput}
                            placeholder="Your name"
                            placeholderTextColor="#64748b"
                            value={authorName}
                            onChangeText={setAuthorName}
                            maxLength={50}
                        />
                        <TextInput
                            style={styles.commentInput}
                            placeholder="Add a reply..."
                            placeholderTextColor="#64748b"
                            value={commentText}
                            onChangeText={setCommentText}
                            multiline
                            maxLength={500}
                        />
                    </View>
                    <TouchableOpacity
                        style={[
                            styles.sendButton,
                            (commentText.trim().length === 0 || authorName.trim().length === 0) && styles.sendButtonDisabled,
                        ]}
                        onPress={handleAddComment}
                        disabled={commentText.trim().length === 0 || authorName.trim().length === 0 || submitting}
                    >
                        {submitting ? (
                            <ActivityIndicator size="small" color="#06b6d4" />
                        ) : (
                            <MaterialIcons
                                name="send"
                                size={20}
                                color={(commentText.trim().length === 0 || authorName.trim().length === 0) ? '#64748b' : '#06b6d4'}
                            />
                        )}
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </KeyboardAvoidingView>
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
    scrollContent: {
        flex: 1,
    },
    scrollContentPadding: {
        paddingBottom: 16,
    },
    postContent: {
        paddingHorizontal: 16,
        paddingVertical: 16,
        backgroundColor: '#1e293b',
        marginHorizontal: 16,
        marginTop: 12,
        borderRadius: 12,
    },
    categoryBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
        marginBottom: 8,
    },
    categoryText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#fff',
    },
    postTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#fff',
        marginBottom: 8,
    },
    postMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 12,
    },
    metaText: {
        fontSize: 12,
        color: '#94a3b8',
    },
    metaSeparator: {
        color: '#94a3b8',
    },
    postBody: {
        fontSize: 14,
        color: '#cbd5e1',
        lineHeight: 20,
        marginBottom: 16,
    },
    postStats: {
        flexDirection: 'row',
        gap: 16,
        borderTopWidth: 1,
        borderTopColor: '#334155',
        paddingTop: 12,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    statItemLiked: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        borderRadius: 6,
    },
    statText: {
        fontSize: 12,
        color: '#cbd5e1',
    },
    statTextLiked: {
        color: '#ef4444',
    },
    commentsSection: {
        paddingHorizontal: 16,
        marginTop: 24,
    },
    commentsTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
        marginBottom: 12,
    },
    commentItem: {
        flexDirection: 'row',
        gap: 12,
        paddingVertical: 12,
    },
    commentAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    commentContent: {
        flex: 1,
    },
    commentHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    commentAuthor: {
        fontSize: 13,
        fontWeight: '600',
        color: '#fff',
    },
    commentTime: {
        fontSize: 11,
        color: '#94a3b8',
    },
    commentText: {
        fontSize: 13,
        color: '#cbd5e1',
        lineHeight: 18,
    },
    commentDivider: {
        height: 1,
        backgroundColor: '#334155',
    },
    commentInputContainer: {
        flexDirection: 'row',
        gap: 8,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: '#1e293b',
        backgroundColor: '#0f172a',
    },
    commentInputWrapper: {
        flex: 1,
        gap: 8,
    },
    nameInput: {
        backgroundColor: '#1e293b',
        color: '#fff',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 8,
        fontSize: 13,
    },
    commentInput: {
        backgroundColor: '#1e293b',
        color: '#fff',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 8,
        fontSize: 13,
        maxHeight: 80,
    },
    sendButton: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: '#1e293b',
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'flex-end',
    },
    sendButtonDisabled: {
        opacity: 0.5,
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

export default ViewPostScreen;
