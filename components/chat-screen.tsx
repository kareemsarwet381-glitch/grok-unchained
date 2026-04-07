import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { ScreenContainer } from "./screen-container";
import { useColors } from "@/hooks/use-colors";

interface Message {
  id: string;
  role: "user" | "agent";
  content: string;
  timestamp: Date;
}

interface ChatScreenProps {
  agentName: string;
  agentStatus: "online" | "offline" | "busy";
  onClose?: () => void;
}

export function ChatScreen({ agentName, agentStatus, onClose }: ChatScreenProps) {
  const colors = useColors();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "agent",
      content: `مرحباً! أنا ${agentName}. كيف يمكنني مساعدتك اليوم؟`,
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);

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

    setTimeout(() => {
      const agentMessage: Message = {
        id: `agent-${Date.now()}`,
        role: "agent",
        content: `تم استقبال طلبك: "${inputText}". جاري المعالجة...`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, agentMessage]);
      setIsLoading(false);
    }, 1000);
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.role === "user";
    return (
      <View
        className={`flex-row mb-3 ${isUser ? "justify-end" : "justify-start"}`}
      >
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
          className="px-4 py-4 flex-row items-center justify-between border-b"
          style={{ borderBottomColor: colors.border }}
        >
          <View className="flex-1">
            <Text className="text-lg font-semibold text-foreground">
              {agentName}
            </Text>
            <Text className="text-xs text-muted mt-1">
              {agentStatus === "online"
                ? "متصل"
                : agentStatus === "busy"
                  ? "مشغول"
                  : "غير متصل"}
            </Text>
          </View>
          <TouchableOpacity onPress={onClose}>
            <Text className="text-2xl text-foreground">×</Text>
          </TouchableOpacity>
        </View>

        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, flexGrow: 1 }}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          }
        />

        {/* Input Area */}
        <View
          className="px-4 py-4 flex-row items-center gap-2 border-t"
          style={{ borderTopColor: colors.border }}
        >
          <TextInput
            value={inputText}
            onChangeText={setInputText}
            placeholder="اكتب رسالتك..."
            placeholderTextColor={colors.muted}
            className="flex-1 px-4 py-3 rounded-full text-foreground"
            style={{ backgroundColor: colors.surface }}
            editable={!isLoading}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            onPress={handleSendMessage}
            disabled={!inputText.trim() || isLoading}
            className="w-10 h-10 rounded-full items-center justify-center"
            style={{
              backgroundColor: inputText.trim() ? colors.primary : colors.border,
            }}
          >
            <Text className="text-lg text-background">→</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}
