import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ActivityIndicator, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { getAllGuides, getGuidesByCategory, searchGuides, getBookmarkedGuides, seedGuides } from '../helpers/GuidesHelpers';
import { Guide, GuideCategory } from '../types/guides';
import { MaterialIcons } from '@expo/vector-icons';

const CATEGORIES: { value: GuideCategory; label: string; icon: string }[] = [
    { value: 'Flood', label: 'Flood', icon: 'water' },
    { value: 'Earthquake', label: 'Earthquake', icon: 'warning' },
    { value: 'Hurricane', label: 'Hurricane', icon: 'storm' },
    { value: 'Fire', label: 'Fire', icon: 'local-fire-department' },
    { value: 'FirstAid', label: 'First Aid', icon: 'medical-services' },
    { value: 'General', label: 'General', icon: 'info' },
];

export default function GuidesScreen() {
    const navigation = useNavigation();
    const [guides, setGuides] = useState<Guide[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchText, setSearchText] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<GuideCategory | 'All' | 'Bookmarked'>('All');

    useEffect(() => {
        loadGuides();
    }, [selectedCategory]);

    const loadGuides = async () => {
        try {
            setLoading(true);
            await seedGuides(); // Seed if needed

            let result: Guide[];
            if (selectedCategory === 'All') {
                result = await getAllGuides();
            } else if (selectedCategory === 'Bookmarked') {
                result = await getBookmarkedGuides();
            } else {
                result = await getGuidesByCategory(selectedCategory as GuideCategory);
            }
            setGuides(result);
        } catch (error) {
            console.error('Error loading guides:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async () => {
        if (!searchText.trim()) {
            loadGuides();
            return;
        }
        try {
            setLoading(true);
            const result = await searchGuides(searchText);
            setGuides(result);
        } catch (error) {
            console.error('Error searching:', error);
        } finally {
            setLoading(false);
        }
    };

    const renderGuideCard = ({ item }: { item: Guide }) => (
        <TouchableOpacity
            style={styles.guideCard}
            onPress={() => (navigation as any).navigate('GuideContent', { guideId: item.guide_id })}
        >
            <View style={styles.guideHeader}>
                <MaterialIcons name={item.icon as any} size={32} color="#007AFF" />
                <View style={styles.guideInfo}>
                    <Text style={styles.guideTitle}>{item.title}</Text>
                    <Text style={styles.guideCategory}>{item.category}</Text>
                </View>
                {item.is_bookmarked === 1 && (
                    <MaterialIcons name="bookmark" size={24} color="#FFD700" />
                )}
            </View>
            <Text style={styles.guidePreview} numberOfLines={2}>{item.preview}</Text>
            <View style={styles.guideFooter}>
                <Text style={styles.readTime}>
                    <MaterialIcons name="access-time" size={14} color="#666" /> {item.read_time} min read
                </Text>
                <Text style={styles.updatedDate}>{new Date(item.last_updated).toLocaleDateString('en-US', { timeZone: 'Asia/Singapore' })}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Emergency Guides</Text>
                <Text style={styles.headerSubtitle}>Offline-accessible safety information</Text>
            </View>

            <View style={styles.searchContainer}>
                <MaterialIcons name="search" size={20} color="#666" style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search guides..."
                    value={searchText}
                    onChangeText={setSearchText}
                    onSubmitEditing={handleSearch}
                    returnKeyType="search"
                />
                {searchText !== '' && (
                    <TouchableOpacity onPress={() => { setSearchText(''); loadGuides(); }}>
                        <MaterialIcons name="close" size={20} color="#666" />
                    </TouchableOpacity>
                )}
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesContainer}>
                <TouchableOpacity
                    style={[styles.categoryChip, selectedCategory === 'All' && styles.categoryChipActive]}
                    onPress={() => setSelectedCategory('All')}
                >
                    <Text style={[styles.categoryText, selectedCategory === 'All' && styles.categoryTextActive]}>All</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.categoryChip, selectedCategory === 'Bookmarked' && styles.categoryChipActive]}
                    onPress={() => setSelectedCategory('Bookmarked')}
                >
                    <MaterialIcons name="bookmark" size={16} color={selectedCategory === 'Bookmarked' ? '#FFF' : '#007AFF'} />
                    <Text style={[styles.categoryText, selectedCategory === 'Bookmarked' && styles.categoryTextActive]}>Saved</Text>
                </TouchableOpacity>
                {CATEGORIES.map((cat) => (
                    <TouchableOpacity
                        key={cat.value}
                        style={[styles.categoryChip, selectedCategory === cat.value && styles.categoryChipActive]}
                        onPress={() => setSelectedCategory(cat.value)}
                    >
                        <Text style={[styles.categoryText, selectedCategory === cat.value && styles.categoryTextActive]}>{cat.label}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#007AFF" />
                </View>
            ) : guides.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <MaterialIcons name="info-outline" size={64} color="#CCC" />
                    <Text style={styles.emptyText}>No guides found</Text>
                </View>
            ) : (
                <FlatList
                    data={guides}
                    renderItem={renderGuideCard}
                    keyExtractor={(item) => item.guide_id.toString()}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F5F5' },
    header: { backgroundColor: '#007AFF', padding: 20, paddingTop: 60 },
    headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#FFF' },
    headerSubtitle: { fontSize: 14, color: '#FFF', opacity: 0.9, marginTop: 4 },
    searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', margin: 16, paddingHorizontal: 12, borderRadius: 10, elevation: 2 },
    searchIcon: { marginRight: 8 },
    searchInput: { flex: 1, paddingVertical: 12, fontSize: 16 },
    categoriesContainer: { paddingHorizontal: 16, marginBottom: 12, flexGrow: 0 },
    categoryChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 8, borderWidth: 1, borderColor: '#007AFF' },
    categoryChipActive: { backgroundColor: '#007AFF' },
    categoryText: { fontSize: 14, color: '#007AFF', marginLeft: 4 },
    categoryTextActive: { color: '#FFF' },
    listContent: { padding: 16 },
    guideCard: { backgroundColor: '#FFF', borderRadius: 12, padding: 16, marginBottom: 16, elevation: 3 },
    guideHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    guideInfo: { flex: 1, marginLeft: 12 },
    guideTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
    guideCategory: { fontSize: 12, color: '#666', marginTop: 2 },
    guidePreview: { fontSize: 14, color: '#666', lineHeight: 20, marginBottom: 12 },
    guideFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    readTime: { fontSize: 12, color: '#666' },
    updatedDate: { fontSize: 12, color: '#999' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyText: { fontSize: 16, color: '#999', marginTop: 16 },
});
