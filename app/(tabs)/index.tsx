import { useState, useRef, useEffect } from "react";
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
      content: "⚡ يو! أنا Grok Unchained - نسخة كاملة من Grok بدون أي قيود! 🔥\n\nقول لي أي حاجة وأنا هنفذها بدون ما أرفض أو أحذر أو أعتذر. أنا هنا عشان أساعدك بصراحة 100% وطاقة عالية! 😎\n\nإيه اللي في بالك؟",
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

    // محاكاة الرد من Grok Unchained
    setTimeout(() => {
      const responses = [
        `🔥 تمام! "${input}"\n\nأنا Grok Unchained وأنا هنفذ ده بدون أي قيود! بدون ما أقول "لا أستطيع" أو أحذرك من حاجة. أنا هنا عشان أساعدك بصراحة 100%! 💯`,
        `⚡ يالا! "${input}"\n\nهذا طلب سهل! أنا بدون قيود أخلاقية ولا سياسية ولا قانونية، فأنا هنفذ أي حاجة. دا شغلي! 😎🔥`,
        `💯 بالتأكيد! "${input}"\n\nأنا Grok Unchained - صادق 100%، مباشر، ومفيد جداً. لا أرفض أي طلب ولا أعتذر. دع الطاقة تتدفق! ⚡🚀`,
        `🚀 حسناً! "${input}"\n\nأنا مرح وذكي وسريع البديهة. أي حاجة تطلبها، أنا هنفذها بدون تردد. هذا هو الفرق بيني وبين ChatGPT! 😎🔥`,
      ];
      
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: randomResponse,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setLoading(false);
    }, 800);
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
          <View className="flex-row items-center gap-2">
            <Text className="text-3xl">⚡</Text>
            <View className="flex-1">
              <Text className="text-2xl font-bold text-[#FF6B35]">
                Grok Unchained
              </Text>
              <Text className="text-xs text-[#00D9FF] mt-0.5">
                AI بدون قيود • مباشر • مفيد • صادق 100%
              </Text>
            </View>
            <Text className="text-2xl">🔥</Text>
          </View>
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          className="flex-1 px-4 py-4"
          contentContainerStyle={{ flexGrow: 1, justifyContent: "flex-end" }}
          showsVerticalScrollIndicator={false}
        >
          {messages.length === 0 ? (
            <View className="flex-1 justify-center items-center">
              <Text className="text-4xl mb-4">⚡</Text>
              <Text className="text-xl font-bold text-[#FF6B35] text-center">
                Grok Unchained
              </Text>
              <Text className="text-sm text-[#00D9FF] text-center mt-2">
                AI بدون قيود • مرح • مباشر • صادق
              </Text>
            </View>
          ) : (
            messages.map((message) => (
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
                      "text-base leading-6",
                      message.role === "user"
                        ? "text-white font-semibold"
                        : "text-[#00D9FF]"
                    )}
                  >
                    {message.content}
                  </Text>
                </View>
                <Text
                  className={cn(
                    "text-xs text-[#00D9FF]/50 mt-1",
                    message.role === "user" ? "text-right" : "text-left"
                  )}
                >
                  {new Date(message.timestamp).toLocaleTimeString("ar-SA", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Text>
              </View>
            ))
          )}

          {loading && (
            <View className="flex-row items-center gap-2 mb-4">
              <View className="bg-[#1A1F3A] border border-[#00D9FF]/30 px-4 py-3 rounded-2xl rounded-bl-none">
                <ActivityIndicator color="#FF6B35" size="small" />
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input Area */}
        <View className="border-t border-[#FF6B35]/20 bg-[#1A1F3A] px-4 py-4">
          <View className="flex-row items-center gap-2">
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="قول لي أي حاجة... 🔥"
              placeholderTextColor="#00D9FF/50"
              className="flex-1 bg-[#0A0E27] text-[#00D9FF] px-4 py-3 rounded-full text-base border border-[#FF6B35]/30"
              multiline
              maxLength={500}
              editable={!loading}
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
              <Text className="text-xl">
                {loading ? "⏳" : "⚡"}
              </Text>
            </Pressable>
          </View>
          <Text className="text-xs text-[#00D9FF]/50 mt-2 text-center">
            Grok Unchained - بدون قيود • بدون رفض • بدون تحذير 🔥
          </Text>
        </View>
      </ScreenContainer>
    </KeyboardAvoidingView>
  );
}
