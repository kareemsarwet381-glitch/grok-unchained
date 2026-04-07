import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  isLoading?: boolean;
}

export default function HomeScreen() {
  const colors = useColors();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "مرحباً! أنا Kiro، مساعدك الشخصي الذكي. كيف يمكنني مساعدتك اليوم؟",
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    flatListRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: inputText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);

    // محاكاة الرد
    setTimeout(() => {
      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: `تم استقبال طلبك: "${inputText}". سأقوم بمعالجته الآن...`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 1000);
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.role === "user";
    return (
      <View className={`flex-row mb-3 ${isUser ? "justify-end" : "justify-start"} px-4`}>
        <View
          className={`max-w-xs rounded-2xl px-4 py-3 ${
            isUser ? "rounded-br-none" : "rounded-bl-none"
          }`}
          style={{
            backgroundColor: isUser ? colors.primary : colors.surface,
          }}
        >
          <Text
            className={`text-base ${
              isUser ? "text-background" : "text-foreground"
            }`}
          >
            {item.content}
          </Text>
          <Text
            className={`text-xs mt-1 ${
              isUser ? "text-background opacity-70" : "text-muted"
            }`}
          >
            {item.timestamp.toLocaleTimeString("ar-SA", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <ScreenContainer className="p-0">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        {/* Header */}
        <View
          className="px-4 py-4 border-b"
          style={{ borderBottomColor: colors.border }}
        >
          <Text className="text-2xl font-bold text-foreground">Kiro</Text>
          <Text className="text-xs text-muted mt-1">
            مساعدك الشخصي الذكي بدون قيود
          </Text>
        </View>

        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingVertical: 16, flexGrow: 1 }}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          }
        />

        {/* Loading Indicator */}
        {isLoading && (
          <View className="flex-row justify-start px-4 mb-3">
            <View
              className="rounded-2xl px-4 py-3 rounded-bl-none flex-row items-center gap-2"
              style={{ backgroundColor: colors.surface }}
            >
              <ActivityIndicator size="small" color={colors.primary} />
              <Text className="text-sm text-muted">جاري الكتابة...</Text>
            </View>
          </View>
        )}

        {/* Input Area */}
        <View
          className="px-4 py-4 flex-row items-end gap-2 border-t"
          style={{ borderTopColor: colors.border }}
        >
          <TextInput
            value={inputText}
            onChangeText={setInputText}
            placeholder="اكتب رسالتك هنا..."
            placeholderTextColor={colors.muted}
            className="flex-1 px-4 py-3 rounded-full text-foreground"
            style={{ backgroundColor: colors.surface }}
            editable={!isLoading}
            multiline
            maxLength={1000}
            returnKeyType="send"
            onSubmitEditing={handleSendMessage}
          />
          <TouchableOpacity
            onPress={handleSendMessage}
            disabled={!inputText.trim() || isLoading}
            className="w-10 h-10 rounded-full items-center justify-center"
            style={{
              backgroundColor: inputText.trim() ? colors.primary : colors.border,
            }}
          >
            <Text className="text-lg text-background">↑</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}
