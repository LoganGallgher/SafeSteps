/**
 * Create Post Screen
 * Create a new forum post
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import type { ForumStackScreenProps } from '../navigation/NavigationTypes';
import { createPost, type ForumCategory } from './ForumHelpers';

type CreatePostScreenProps = ForumStackScreenProps<'CreatePost'>;

const CreatePostScreen: React.FC<CreatePostScreenProps> = ({ navigation }) => {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [category, setCategory] = useState<ForumCategory>('general');
    const [authorName, setAuthorName] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const categories = [
        { id: 'flood', label: 'Flood', color: '#3b82f6' },
        { id: 'earthquake', label: 'Earthquake', color: '#ef4444' },
        { id: 'hurricane', label: 'Hurricane', color: '#f59e0b' },
        { id: 'fire', label: 'Fire', color: '#dc2626' },
        { id: 'general', label: 'General', color: '#06b6d4' },
    ];

    const handleCreatePost = async () => {
        if (title.trim().length === 0) {
            Alert.alert('Missing Title', 'Please enter a post title');
            return;
        }
        if (content.trim().length === 0) {
            Alert.alert('Missing Content', 'Please enter post content');
            return;
        }
        if (authorName.trim().length === 0) {
            Alert.alert('Missing Name', 'Please enter your name');
            return;
        }

        try {
            setSubmitting(true);
            await createPost(title.trim(), content.trim(), category, authorName.trim());
            Alert.alert('Success', 'Post created successfully!', [
                {
                    text: 'OK',
                    onPress: () => navigation.goBack(),
                },
            ]);
        } catch (error) {
            console.error('Failed to create post:', error);
            Alert.alert('Error', 'Failed to create post. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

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
                    <Text style={styles.headerTitle}>Create Post</Text>
                    <TouchableOpacity
                        onPress={handleCreatePost}
                        disabled={title.trim().length === 0 || content.trim().length === 0 || authorName.trim().length === 0 || submitting}
                    >
                        {submitting ? (
                            <ActivityIndicator size="small" color="#06b6d4" />
                        ) : (
                            <Text
                                style={[
                                    styles.headerButton,
                                    (title.trim().length === 0 || content.trim().length === 0 || authorName.trim().length === 0) &&
                                    styles.headerButtonDisabled,
                                ]}
                            >
                                Post
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>

                <ScrollView
                    style={styles.scrollContent}
                    contentContainerStyle={styles.scrollContentPadding}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Author Name Input */}
                    <View style={styles.section}>
                        <Text style={styles.sectionLabel}>Your Name</Text>
                        <TextInput
                            style={styles.titleInput}
                            placeholder="Enter your name"
                            placeholderTextColor="#64748b"
                            value={authorName}
                            onChangeText={setAuthorName}
                            maxLength={50}
                        />
                        <Text style={styles.charCount}>
                            {authorName.length}/50
                        </Text>
                    </View>
                    {/* Category Selection */}
                    <View style={styles.section}>
                        <Text style={styles.sectionLabel}>Category</Text>
                        <View style={styles.categoryGrid}>
                            {categories.map((cat) => (
                                <TouchableOpacity
                                    key={cat.id}
                                    style={[
                                        styles.categoryButton,
                                        category === cat.id && styles.categoryButtonActive,
                                    ]}
                                    onPress={() => setCategory(cat.id as any)}
                                >
                                    <View
                                        style={[
                                            styles.categoryIndicator,
                                            { backgroundColor: cat.color },
                                            category === cat.id && { opacity: 1 },
                                        ]}
                                    />
                                    <Text
                                        style={[
                                            styles.categoryLabel,
                                            category === cat.id && styles.categoryLabelActive,
                                        ]}
                                    >
                                        {cat.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Title Input */}
                    <View style={styles.section}>
                        <Text style={styles.sectionLabel}>Title</Text>
                        <TextInput
                            style={styles.titleInput}
                            placeholder="Enter post title"
                            placeholderTextColor="#64748b"
                            value={title}
                            onChangeText={setTitle}
                            maxLength={100}
                        />
                        <Text style={styles.charCount}>
                            {title.length}/100
                        </Text>
                    </View>

                    {/* Content Input */}
                    <View style={styles.section}>
                        <Text style={styles.sectionLabel}>Content</Text>
                        <TextInput
                            style={styles.contentInput}
                            placeholder="Share your thoughts, experiences, or tips..."
                            placeholderTextColor="#64748b"
                            value={content}
                            onChangeText={setContent}
                            multiline
                            maxLength={1000}
                            textAlignVertical="top"
                        />
                        <Text style={styles.charCount}>
                            {content.length}/1000
                        </Text>
                    </View>

                    {/* Tips */}
                    <View style={styles.tipsSection}>
                        <Text style={styles.tipsTitle}>Tips for a great post:</Text>
                        <View style={styles.tipItem}>
                            <MaterialIcons name="check-circle" size={14} color="#06b6d4" />
                            <Text style={styles.tipText}>Be clear and specific in your title</Text>
                        </View>
                        <View style={styles.tipItem}>
                            <MaterialIcons name="check-circle" size={14} color="#06b6d4" />
                            <Text style={styles.tipText}>Provide helpful details in your content</Text>
                        </View>
                        <View style={styles.tipItem}>
                            <MaterialIcons name="check-circle" size={14} color="#06b6d4" />
                            <Text style={styles.tipText}>Choose the most relevant category</Text>
                        </View>
                        <View style={styles.tipItem}>
                            <MaterialIcons name="check-circle" size={14} color="#06b6d4" />
                            <Text style={styles.tipText}>Be respectful to other community members</Text>
                        </View>
                    </View>
                </ScrollView>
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
    headerButton: {
        fontSize: 14,
        fontWeight: '600',
        color: '#06b6d4',
    },
    headerButtonDisabled: {
        color: '#64748b',
        opacity: 0.5,
    },
    scrollContent: {
        flex: 1,
    },
    scrollContentPadding: {
        paddingHorizontal: 16,
        paddingVertical: 16,
    },
    section: {
        marginBottom: 24,
    },
    sectionLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 8,
    },
    categoryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    categoryButton: {
        flex: 1,
        minWidth: '30%',
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1e293b',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        gap: 8,
    },
    categoryButtonActive: {
        borderWidth: 2,
        borderColor: '#06b6d4',
    },
    categoryIndicator: {
        width: 12,
        height: 12,
        borderRadius: 6,
        opacity: 0.5,
    },
    categoryLabel: {
        fontSize: 13,
        fontWeight: '500',
        color: '#cbd5e1',
    },
    categoryLabelActive: {
        color: '#fff',
        fontWeight: '600',
    },
    titleInput: {
        backgroundColor: '#1e293b',
        color: '#fff',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
        marginBottom: 6,
    },
    contentInput: {
        backgroundColor: '#1e293b',
        color: '#fff',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
        minHeight: 200,
        marginBottom: 6,
    },
    charCount: {
        fontSize: 11,
        color: '#94a3b8',
        textAlign: 'right',
    },
    tipsSection: {
        backgroundColor: '#1e293b',
        borderRadius: 8,
        padding: 12,
        marginBottom: 24,
    },
    tipsTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: '#06b6d4',
        marginBottom: 8,
    },
    tipItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        marginBottom: 6,
    },
    tipText: {
        fontSize: 12,
        color: '#cbd5e1',
        flex: 1,
        marginTop: 2,
    },
});

export default CreatePostScreen;
