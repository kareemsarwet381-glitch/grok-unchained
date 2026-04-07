export interface SearchableItem {
  id: string;
  title: string;
  content: string;
  type: "conversation" | "workflow" | "agent";
  timestamp: Date;
  tags?: string[];
}

export interface SearchResult {
  item: SearchableItem;
  relevance: number;
  highlights?: string[];
}

export interface Favorite {
  id: string;
  itemId: string;
  itemType: "conversation" | "workflow" | "agent";
  title: string;
  addedAt: Date;
  notes?: string;
}

export class SearchEngine {
  private items: Map<string, SearchableItem> = new Map();
  private favorites: Map<string, Favorite> = new Map();
  private searchHistory: Array<{
    query: string;
    timestamp: Date;
    resultCount: number;
  }> = [];

  async addItem(item: SearchableItem): Promise<void> {
    this.items.set(item.id, item);
  }

  async removeItem(id: string): Promise<boolean> {
    return this.items.delete(id);
  }

  async search(query: string, type?: SearchableItem["type"]): Promise<SearchResult[]> {
    const queryLower = query.toLowerCase();
    const results: SearchResult[] = [];

    for (const item of this.items.values()) {
      // تصفية حسب النوع
      if (type && item.type !== type) continue;

      // حساب الصلة
      const titleRelevance = this.calculateRelevance(queryLower, item.title.toLowerCase());
      const contentRelevance = this.calculateRelevance(queryLower, item.content.toLowerCase());
      const tagsRelevance = item.tags
        ? item.tags.some((tag) => tag.toLowerCase().includes(queryLower))
          ? 0.8
          : 0
        : 0;

      const relevance = Math.max(titleRelevance * 0.5 + contentRelevance * 0.3 + tagsRelevance * 0.2, 0);

      if (relevance > 0) {
        const highlights = this.getHighlights(queryLower, item.title, item.content);
        results.push({ item, relevance, highlights });
      }
    }

    // ترتيب حسب الصلة
    results.sort((a, b) => b.relevance - a.relevance);

    // تسجيل البحث
    this.searchHistory.push({
      query,
      timestamp: new Date(),
      resultCount: results.length,
    });

    return results;
  }

  private calculateRelevance(query: string, text: string): number {
    const queryWords = query.split(/\s+/).filter((w) => w.length > 0);
    if (queryWords.length === 0) return 0;

    let matches = 0;
    for (const word of queryWords) {
      if (text.includes(word)) {
        matches++;
      }
    }

    return matches / queryWords.length;
  }

  private getHighlights(query: string, title: string, content: string): string[] {
    const highlights: string[] = [];
    const queryWords = query.split(/\s+/).filter((w) => w.length > 0);

    for (const word of queryWords) {
      if (title.toLowerCase().includes(word)) {
        const index = title.toLowerCase().indexOf(word);
        highlights.push(title.substring(Math.max(0, index - 20), index + word.length + 20));
      }

      if (content.toLowerCase().includes(word)) {
        const index = content.toLowerCase().indexOf(word);
        highlights.push(content.substring(Math.max(0, index - 20), index + word.length + 20));
      }
    }

    return highlights.slice(0, 3);
  }

  async addFavorite(itemId: string, itemType: SearchableItem["type"], title: string, notes?: string): Promise<Favorite> {
    const id = `fav-${Date.now()}`;
    const favorite: Favorite = {
      id,
      itemId,
      itemType,
      title,
      addedAt: new Date(),
      notes,
    };

    this.favorites.set(id, favorite);
    return favorite;
  }

  async removeFavorite(favoriteId: string): Promise<boolean> {
    return this.favorites.delete(favoriteId);
  }

  async isFavorite(itemId: string): Promise<boolean> {
    for (const favorite of this.favorites.values()) {
      if (favorite.itemId === itemId) {
        return true;
      }
    }
    return false;
  }

  async getFavorites(type?: SearchableItem["type"]): Promise<Favorite[]> {
    const favorites = Array.from(this.favorites.values());
    if (type) {
      return favorites.filter((f) => f.itemType === type);
    }
    return favorites.sort((a, b) => b.addedAt.getTime() - a.addedAt.getTime());
  }

  async updateFavoriteNotes(favoriteId: string, notes: string): Promise<Favorite | null> {
    const favorite = this.favorites.get(favoriteId);
    if (favorite) {
      favorite.notes = notes;
      return favorite;
    }
    return null;
  }

  getSearchHistory(): Array<{
    query: string;
    timestamp: Date;
    resultCount: number;
  }> {
    return this.searchHistory.slice(-10);
  }

  clearSearchHistory(): void {
    this.searchHistory = [];
  }

  async getRecentSearches(limit: number = 5): Promise<string[]> {
    const unique = new Set<string>();
    const recent: string[] = [];

    for (let i = this.searchHistory.length - 1; i >= 0 && recent.length < limit; i--) {
      if (!unique.has(this.searchHistory[i].query)) {
        unique.add(this.searchHistory[i].query);
        recent.push(this.searchHistory[i].query);
      }
    }

    return recent;
  }

  getStats() {
    return {
      totalItems: this.items.size,
      totalFavorites: this.favorites.size,
      searchCount: this.searchHistory.length,
      itemsByType: {
        conversation: Array.from(this.items.values()).filter((i) => i.type === "conversation").length,
        workflow: Array.from(this.items.values()).filter((i) => i.type === "workflow").length,
        agent: Array.from(this.items.values()).filter((i) => i.type === "agent").length,
      },
      favoritesByType: {
        conversation: Array.from(this.favorites.values()).filter((f) => f.itemType === "conversation").length,
        workflow: Array.from(this.favorites.values()).filter((f) => f.itemType === "workflow").length,
        agent: Array.from(this.favorites.values()).filter((f) => f.itemType === "agent").length,
      },
    };
  }
}
