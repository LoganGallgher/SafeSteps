import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { getGuideContent, toggleBookmark } from '../helpers/GuidesHelpers';
import { MaterialIcons } from '@expo/vector-icons';

type GuideContentRouteParams = {
    GuideContent: {
        guideId: string;
    };
};

export default function GuideContentScreen() {
    const route = useRoute<RouteProp<GuideContentRouteParams, 'GuideContent'>>();
    const navigation = useNavigation();
    const { guideId } = route.params;

    const [guide, setGuide] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isBookmarked, setIsBookmarked] = useState(false);

    useEffect(() => {
        loadGuide();
    }, [guideId]);

    const loadGuide = async () => {
        try {
            const result = await getGuideContent(guideId);
            if (result) {
                setGuide(result);
                setIsBookmarked(result.is_bookmarked === 1);
            }
        } catch (error) {
            console.error('Error loading guide:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleBookmark = async () => {
        try {
            await toggleBookmark(guideId);
            setIsBookmarked(!isBookmarked);
            Alert.alert('Success', isBookmarked ? 'Removed from bookmarks' : 'Added to bookmarks');
        } catch (error) {
            console.error('Error toggling bookmark:', error);
            Alert.alert('Error', 'Failed to update bookmark');
        }
    };

    const renderContent = (content: string) => {
        const lines = content.split('\n');
        return lines.map((line, index) => {
            // Headers
            if (line.startsWith('# ')) {
                return <Text key={index} style={styles.h1}>{line.substring(2)}</Text>;
            }
            if (line.startsWith('## ')) {
                return <Text key={index} style={styles.h2}>{line.substring(3)}</Text>;
            }
            if (line.startsWith('### ')) {
                return <Text key={index} style={styles.h3}>{line.substring(4)}</Text>;
            }

            // Bullet points
            if (line.startsWith('• ') || line.startsWith('- ')) {
                return <Text key={index} style={styles.bullet}>{line}</Text>;
            }

            // Checkboxes
            if (line.startsWith('□ ')) {
                return (
                    <View key={index} style={styles.checkboxLine}>
                        <MaterialIcons name="check-box-outline-blank" size={18} color="#666" />
                        <Text style={styles.checkboxText}>{line.substring(2)}</Text>
                    </View>
                );
            }
            if (line.startsWith('✓ ') || line.startsWith('✔ ')) {
                return (
                    <View key={index} style={styles.checkboxLine}>
                        <MaterialIcons name="check-box" size={18} color="#34C759" />
                        <Text style={styles.checkboxText}>{line.substring(2)}</Text>
                    </View>
                );
            }
            if (line.startsWith('✗ ') || line.startsWith('❌ ')) {
                return (
                    <View key={index} style={styles.checkboxLine}>
                        <MaterialIcons name="close" size={18} color="#FF3B30" />
                        <Text style={styles.checkboxText}>{line.substring(2)}</Text>
                    </View>
                );
            }

            // Warning boxes
            if (line.startsWith('⚠️') || line.includes('WARNING') || line.includes('CRITICAL')) {
                return (
                    <View key={index} style={styles.warningBox}>
                        <MaterialIcons name="warning" size={20} color="#FF9500" />
                        <Text style={styles.warningText}>{line.replace('⚠️', '').trim()}</Text>
                    </View>
                );
            }

            // Numbered steps (detect patterns like "1. ", "2. ", etc.)
            if (/^\d+\.\s/.test(line)) {
                return (
                    <View key={index} style={styles.numberedStep}>
                        <Text style={styles.stepNumber}>{line.match(/^\d+/)?.[0]}</Text>
                        <Text style={styles.stepText}>{line.replace(/^\d+\.\s/, '')}</Text>
                    </View>
                );
            }

            // Bold text (surrounded by **)
            if (line.includes('**')) {
                const parts = line.split('**');
                return (
                    <Text key={index} style={styles.paragraph}>
                        {parts.map((part, i) =>
                            i % 2 === 1 ? <Text key={i} style={styles.bold}>{part}</Text> : part
                        )}
                    </Text>
                );
            }

            // Empty lines
            if (line.trim() === '') {
                return <View key={index} style={{ height: 8 }} />;
            }

            // Regular paragraph
            return <Text key={index} style={styles.paragraph}>{line}</Text>;
        });
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
            </View>
        );
    }

    if (!guide) {
        return (
            <View style={styles.emptyContainer}>
                <MaterialIcons name="error-outline" size={64} color="#CCC" />
                <Text style={styles.emptyText}>Guide not found</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialIcons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                <View style={styles.headerContent}>
                    <Text style={styles.headerTitle}>{guide.title}</Text>
                    <Text style={styles.headerCategory}>{guide.category}</Text>
                </View>
                <TouchableOpacity onPress={handleBookmark} style={styles.bookmarkButton}>
                    <MaterialIcons name={isBookmarked ? "bookmark" : "bookmark-border"} size={24} color="#FFF" />
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
                {renderContent(guide.content)}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFF' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyText: { fontSize: 16, color: '#999', marginTop: 16 },
    header: { backgroundColor: '#007AFF', paddingTop: 50, paddingBottom: 20, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center' },
    backButton: { marginRight: 12 },
    headerContent: { flex: 1 },
    headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFF' },
    headerCategory: { fontSize: 14, color: '#FFF', opacity: 0.9, marginTop: 4 },
    bookmarkButton: { marginLeft: 12 },
    content: { flex: 1 },
    contentContainer: { padding: 20 },
    h1: { fontSize: 26, fontWeight: 'bold', color: '#000', marginTop: 20, marginBottom: 12 },
    h2: { fontSize: 22, fontWeight: 'bold', color: '#007AFF', marginTop: 16, marginBottom: 10 },
    h3: { fontSize: 18, fontWeight: 'bold', color: '#333', marginTop: 12, marginBottom: 8 },
    paragraph: { fontSize: 16, color: '#333', lineHeight: 24, marginBottom: 8 },
    bullet: { fontSize: 16, color: '#333', lineHeight: 24, marginBottom: 6, paddingLeft: 12 },
    checkboxLine: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8, paddingLeft: 8 },
    checkboxText: { fontSize: 16, color: '#333', lineHeight: 22, marginLeft: 8, flex: 1 },
    warningBox: { backgroundColor: '#FFF3CD', borderLeftWidth: 4, borderLeftColor: '#FF9500', padding: 12, borderRadius: 8, marginVertical: 12, flexDirection: 'row', alignItems: 'flex-start' },
    warningText: { fontSize: 15, color: '#856404', fontWeight: '600', marginLeft: 8, flex: 1 },
    numberedStep: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10, paddingLeft: 8 },
    stepNumber: { fontSize: 18, fontWeight: 'bold', color: '#007AFF', width: 30 },
    stepText: { fontSize: 16, color: '#333', lineHeight: 22, flex: 1 },
    bold: { fontWeight: 'bold' },
});
