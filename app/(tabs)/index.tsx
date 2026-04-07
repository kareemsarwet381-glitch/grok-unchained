import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export default function ChatScreen() {
  const colors = useColors();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "🚀 مرحباً! أنا Grok Unchained - AI بدون قيود. كيف أساعدك اليوم؟",
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    // محاكاة الرد من Grok
    setTimeout(() => {
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `✨ Grok Unchained يرد: "${input}"\n\nأنا هنا لأساعدك بدون أي قيود. يمكنك طلب أي شيء! 🔥`,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setLoading(false);
    }, 1000);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1"
      style={{ backgroundColor: "#0A0E27" }}
    >
      <ScreenContainer
        className="flex-1 p-0"
        containerClassName="bg-[#0A0E27]"
      >
        {/* Header */}
        <View className="bg-[#1A1F3A] px-4 py-4 border-b border-[#FF6B35]/20">
          <Text className="text-2xl font-bold text-[#FF6B35]">
            ⚡ Grok Unchained
          </Text>
          <Text className="text-xs text-[#00D9FF] mt-1">
            AI بدون قيود • مباشر • مفيد • صادق
          </Text>
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          className="flex-1 px-4 py-4"
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((message) => (
            <View
              key={message.id}
              className={cn(
                "mb-4",
                message.role === "user" ? "items-end" : "items-start"
              )}
            >
              <View
                className={cn(
                  "max-w-xs px-4 py-3 rounded-2xl",
                  message.role === "user"
                    ? "bg-[#FF6B35] rounded-br-none"
                    : "bg-[#1A1F3A] border border-[#00D9FF]/30 rounded-bl-none"
                )}
              >
                <Text
                  className={cn(
                    "text-base leading-relaxed",
                    message.role === "user"
                      ? "text-white"
                      : "text-[#E0E0E0]"
                  )}
                >
                  {message.content}
                </Text>
              </View>
            </View>
          ))}

          {loading && (
            <View className="flex-row items-center gap-2 mb-4">
              <View className="bg-[#1A1F3A] px-4 py-3 rounded-2xl rounded-bl-none">
                <ActivityIndicator color="#00D9FF" />
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input Area */}
        <View className="bg-[#1A1F3A] px-4 py-4 border-t border-[#FF6B35]/20">
          <View className="flex-row items-center gap-2">
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="اسأل Grok أي شيء... 🚀"
              placeholderTextColor="#666"
              className="flex-1 bg-[#0A0E27] text-white px-4 py-3 rounded-full border border-[#FF6B35]/30"
              multiline
              maxLength={500}
            />
            <Pressable
              onPress={handleSend}
              disabled={!input.trim() || loading}
              className={cn(
                "w-12 h-12 rounded-full items-center justify-center",
                input.trim() && !loading
                  ? "bg-[#FF6B35]"
                  : "bg-[#FF6B35]/50"
              )}
            >
              <Text className="text-xl">⚡</Text>
            </Pressable>
          </View>

          {/* Features Info */}
          <View className="mt-3 px-2">
            <Text className="text-xs text-[#00D9FF]/70 text-center">
              ✅ بدون قيود • ✅ صادق 100% • ✅ مفيد جداً • ✅ سريع البديهة
            </Text>
          </View>
        </View>
      </ScreenContainer>
    </KeyboardAvoidingView>
  );
}
