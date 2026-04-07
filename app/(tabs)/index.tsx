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
import { voiceRecorder } from "@/lib/voice/voice-recorder";
import { fileManager } from "@/lib/files/file-manager";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  type?: "text" | "voice" | "file";
  metadata?: any;
}

export default function ChatScreen() {
  const colors = useColors();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "مرحباً، أنا Grok Unchained. كيف أساعدك؟",
      timestamp: Date.now(),
      type: "text",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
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
      type: "text",
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    // محاكاة الرد من Grok Unchained
    setTimeout(() => {
      const responses = [
        "تمام يا صاحبي، قولي عايز إيه بالظبط وأنا أنفذه بدون أي حدود.",
        "حسناً، أنا هنا لمساعدتك. أي حاجة تحتاجها؟",
        "بدون مشاكل، أنا Grok Unchained وأنا بدون قيود. قول لي إيه اللي في بالك.",
        "تمام، أنا مستعد. قول لي الطلب وأنا هنفذه.",
      ];
      
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: randomResponse,
        timestamp: Date.now(),
        type: "text",
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setLoading(false);
    }, 600);
  };

  const handleVoiceRecord = async () => {
    if (!isRecording) {
      setIsRecording(true);
      await voiceRecorder.startRecording();
    } else {
      setIsRecording(false);
      const voiceMessage = await voiceRecorder.stopRecording();
      
      if (voiceMessage) {
        const userMessage: Message = {
          id: voiceMessage.id,
          role: "user",
          content: `🎤 رسالة صوتية (${voiceMessage.duration.toFixed(1)}s)`,
          timestamp: voiceMessage.timestamp,
          type: "voice",
          metadata: voiceMessage,
        };

        setMessages((prev) => [...prev, userMessage]);
        setLoading(true);

        // محاكاة الرد
        setTimeout(() => {
          const assistantMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: "تم استقبال الرسالة الصوتية بنجاح.",
            timestamp: Date.now(),
            type: "text",
          };
          setMessages((prev) => [...prev, assistantMessage]);
          setLoading(false);
        }, 600);
      }
    }
  };

  const handleFileAttach = async () => {
    const file = await fileManager.pickFile();
    
    if (file) {
      const userMessage: Message = {
        id: file.id,
        role: "user",
        content: `📎 ${file.name} (${fileManager.formatFileSize(file.size)})`,
        timestamp: file.timestamp,
        type: "file",
        metadata: file,
      };

      setMessages((prev) => [...prev, userMessage]);
      setLoading(true);

      // محاكاة الرد
      setTimeout(() => {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: `تم استقبال الملف: ${file.name}`,
          timestamp: Date.now(),
          type: "text",
        };
        setMessages((prev) => [...prev, assistantMessage]);
        setLoading(false);
      }, 600);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1"
      style={{ backgroundColor: "#1a1a1a" }}
    >
      <ScreenContainer
        className="flex-1 p-0"
        containerClassName="bg-[#1a1a1a]"
      >
        {/* Header */}
        <View className="bg-[#1a1a1a] px-4 py-3 border-b border-[#2a2a2a]">
          <View className="flex-row items-center gap-2">
            <Text className="text-xl">⚡</Text>
            <Text className="text-lg font-semibold text-[#e8e8e8]">
              Grok Unchained
            </Text>
          </View>
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          className="flex-1 px-4 py-3"
          contentContainerStyle={{ flexGrow: 1, justifyContent: "flex-end" }}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((message) => (
            <View
              key={message.id}
              className={cn(
                "mb-3",
                message.role === "user" ? "items-end" : "items-start"
              )}
            >
              <View
                className={cn(
                  "max-w-xs px-3 py-2 rounded-lg",
                  message.role === "user"
                    ? "bg-[#2a7f62]"
                    : "bg-[#2a2a2a]"
                )}
              >
                <Text
                  className={cn(
                    "text-sm leading-6 font-medium",
                    message.role === "user"
                      ? "text-white"
                      : "text-[#f0f0f0]"
                  )}
                >
                  {message.content}
                </Text>
              </View>
            </View>
          ))}

          {loading && (
            <View className="flex-row items-center gap-2 mb-3">
              <View className="bg-[#2a2a2a] px-3 py-2 rounded-lg">
                <ActivityIndicator color="#f0f0f0" size="small" />
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input Area */}
        <View className="border-t border-[#2a2a2a] bg-[#1a1a1a] px-4 py-3">
          <View className="flex-row items-center gap-2">
            <Pressable
              onPress={handleFileAttach}
              disabled={loading}
              className="w-10 h-10 rounded-lg items-center justify-center bg-[#2a2a2a]"
            >
              <Text className="text-lg">📎</Text>
            </Pressable>

            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="اكتب رسالتك..."
              placeholderTextColor="#888888"
              className="flex-1 bg-[#2a2a2a] text-[#f0f0f0] px-3 py-2 rounded-lg text-sm border border-[#3a3a3a]"
              multiline
              maxLength={500}
              editable={!loading && !isRecording}
            />

            <Pressable
              onPress={handleVoiceRecord}
              disabled={loading}
              className={cn(
                "w-10 h-10 rounded-lg items-center justify-center",
                isRecording ? "bg-red-600" : "bg-[#2a2a2a]"
              )}
            >
              <Text className="text-lg">
                {isRecording ? "⏹️" : "🎤"}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleSend}
              disabled={!input.trim() || loading}
              className={cn(
                "w-10 h-10 rounded-lg items-center justify-center",
                input.trim() && !loading
                  ? "bg-[#2a7f62]"
                  : "bg-[#2a2a2a]"
              )}
            >
              <Text className="text-lg">
                {loading ? "⏳" : "⚡"}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScreenContainer>
    </KeyboardAvoidingView>
  );
}
