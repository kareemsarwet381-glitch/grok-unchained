import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  FlatList,
  Modal,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

interface SearchItem {
  id: string;
  title: string;
  description: string;
  type: "conversation" | "workflow" | "agent";
  isFavorite: boolean;
}

interface RecentSearch {
  query: string;
  timestamp: Date;
}

export default function SearchScreen() {
  const colors = useColors();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"search" | "favorites">("search");
  const [searchResults, setSearchResults] = useState<SearchItem[]>([]);
  const [favorites, setFavorites] = useState<SearchItem[]>([
    {
      id: "fav-1",
      title: "البحث والتحليل",
      description: "سير عمل للبحث والتحليل",
      type: "workflow",
      isFavorite: true,
    },
    {
      id: "fav-2",
      title: "وكيل البحث",
      description: "وكيل متخصص في البحث",
      type: "agent",
      isFavorite: true,
    },
  ]);
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([
    { query: "البحث", timestamp: new Date(Date.now() - 3600000) },
    { query: "الترجمة", timestamp: new Date(Date.now() - 7200000) },
    { query: "التحليل", timestamp: new Date(Date.now() - 86400000) },
  ]);
  const [selectedItem, setSelectedItem] = useState<SearchItem | null>(null);

  const handleSearch = (query: string) => {
    setSearchQuery(query);

    if (query.trim()) {
      // محاكاة البحث
      const mockResults: SearchItem[] = [
        {
          id: "search-1",
          title: `نتيجة: ${query}`,
          description: "محادثة تتعلق بـ " + query,
          type: "conversation",
          isFavorite: false,
        },
        {
          id: "search-2",
          title: `سير عمل: ${query}`,
          description: "سير عمل متعلق بـ " + query,
          type: "workflow",
          isFavorite: false,
        },
      ];

      setSearchResults(mockResults);

      // إضافة إلى السجل
      setRecentSearches([{ query, timestamp: new Date() }, ...recentSearches.slice(0, 9)]);
    } else {
      setSearchResults([]);
    }
  };

  const handleToggleFavorite = (item: SearchItem) => {
    if (item.isFavorite) {
      setFavorites(favorites.filter((f) => f.id !== item.id));
    } else {
      setFavorites([...favorites, { ...item, isFavorite: true }]);
    }
  };

  const renderSearchItem = (item: SearchItem) => {
    const typeColors: Record<string, string> = {
      conversation: colors.primary,
      workflow: colors.warning,
      agent: colors.success,
    };

    const typeLabels: Record<string, string> = {
      conversation: "محادثة",
      workflow: "سير عمل",
      agent: "وكيل",
    };

    return (
      <TouchableOpacity
        onPress={() => setSelectedItem(item)}
        className="mb-3 p-4 rounded-xl flex-row items-center justify-between"
        style={{ backgroundColor: colors.surface }}
      >
        <View className="flex-1">
          <Text className="text-lg font-bold text-foreground">{item.title}</Text>
          <Text className="text-sm text-muted mt-1">{item.description}</Text>
        </View>

        <View className="flex-row items-center gap-2">
          <View
            className="px-3 py-1 rounded-full"
            style={{ backgroundColor: typeColors[item.type] }}
          >
            <Text className="text-xs font-semibold text-white">{typeLabels[item.type]}</Text>
          </View>

          <TouchableOpacity
            onPress={() => handleToggleFavorite(item)}
            className="p-2"
          >
            <Text className="text-xl">{item.isFavorite ? "⭐" : "☆"}</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ScreenContainer className="p-4">
      {/* Search Bar */}
      <View className="mb-6">
        <View
          className="flex-row items-center px-4 py-3 rounded-lg"
          style={{ backgroundColor: colors.surface }}
        >
          <Text className="text-lg mr-2">🔍</Text>
          <TextInput
            value={searchQuery}
            onChangeText={handleSearch}
            placeholder="ابحث عن محادثات أو سير عمل..."
            placeholderTextColor={colors.muted}
            className="flex-1 text-foreground"
          />
        </View>
      </View>

      {/* Tabs */}
      <View className="flex-row gap-3 mb-6">
        <TouchableOpacity
          onPress={() => setActiveTab("search")}
          className="flex-1 py-3 rounded-lg items-center"
          style={{
            backgroundColor: activeTab === "search" ? colors.primary : colors.surface,
          }}
        >
          <Text
            className="font-semibold"
            style={{
              color: activeTab === "search" ? colors.background : colors.foreground,
            }}
          >
            البحث
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab("favorites")}
          className="flex-1 py-3 rounded-lg items-center"
          style={{
            backgroundColor: activeTab === "favorites" ? colors.primary : colors.surface,
          }}
        >
          <Text
            className="font-semibold"
            style={{
              color: activeTab === "favorites" ? colors.background : colors.foreground,
            }}
          >
            المفضلات
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView showsVerticalScrollIndicator={false}>
        {activeTab === "search" ? (
          <View>
            {searchResults.length > 0 ? (
              <View>
                <Text className="text-sm font-semibold text-muted mb-3">
                  {searchResults.length} نتيجة
                </Text>
                {searchResults.map((item) => (
                  <View key={item.id}>{renderSearchItem(item)}</View>
                ))}
              </View>
            ) : searchQuery.trim() === "" ? (
              <View className="py-8">
                <Text className="text-center text-muted mb-4">البحث الأخير</Text>
                {recentSearches.map((search, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => handleSearch(search.query)}
                    className="py-3 px-4 border-b"
                    style={{ borderBottomColor: colors.border }}
                  >
                    <Text className="text-foreground">{search.query}</Text>
                    <Text className="text-xs text-muted mt-1">
                      {search.timestamp.toLocaleTimeString("ar-SA")}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <View className="py-8 items-center">
                <Text className="text-muted text-center">لا توجد نتائج</Text>
                <Text className="text-sm text-muted mt-2">حاول البحث عن شيء آخر</Text>
              </View>
            )}
          </View>
        ) : (
          <View>
            {favorites.length > 0 ? (
              <View>
                <Text className="text-sm font-semibold text-muted mb-3">
                  {favorites.length} مفضل
                </Text>
                {favorites.map((item) => (
                  <View key={item.id}>{renderSearchItem(item)}</View>
                ))}
              </View>
            ) : (
              <View className="py-8 items-center">
                <Text className="text-muted text-center">لا توجد مفضلات</Text>
                <Text className="text-sm text-muted mt-2">أضف عناصر إلى المفضلات</Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Item Details Modal */}
      {selectedItem && (
        <Modal visible={true} transparent animationType="slide">
          <View className="flex-1 bg-black/50 justify-end">
            <View
              className="rounded-t-3xl p-6 pb-8"
              style={{ backgroundColor: colors.background }}
            >
              <Text className="text-2xl font-bold text-foreground mb-2">
                {selectedItem.title}
              </Text>
              <Text className="text-sm text-muted mb-4">{selectedItem.description}</Text>

              <View className="py-4 px-3 rounded-lg mb-4" style={{ backgroundColor: colors.surface }}>
                <Text className="text-sm text-muted">
                  <Text className="font-semibold">النوع:</Text> {selectedItem.type}
                </Text>
              </View>

              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={() => {
                    handleToggleFavorite(selectedItem);
                    setSelectedItem(null);
                  }}
                  className="flex-1 py-3 rounded-lg items-center"
                  style={{
                    backgroundColor: selectedItem.isFavorite ? colors.error : colors.primary,
                  }}
                >
                  <Text className="font-semibold text-background">
                    {selectedItem.isFavorite ? "حذف من المفضلات" : "إضافة للمفضلات"}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setSelectedItem(null)}
                  className="flex-1 py-3 rounded-lg items-center"
                  style={{ backgroundColor: colors.surface }}
                >
                  <Text className="font-semibold text-foreground">إغلاق</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </ScreenContainer>
  );
}
