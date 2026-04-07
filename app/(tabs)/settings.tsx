import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  TextInput,
  Modal,
  FlatList,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

interface SettingsSection {
  title: string;
  items: SettingItem[];
}

interface SettingItem {
  id: string;
  label: string;
  type: "toggle" | "select" | "input" | "button";
  value?: boolean | string;
  options?: Array<{ label: string; value: string }>;
  onPress?: () => void;
}

export default function SettingsScreen() {
  const colors = useColors();
  const [settings, setSettings] = useState({
    notifications: true,
    sound: true,
    vibration: true,
    darkMode: true,
    model: "ollama",
    temperature: "0.7",
    maxTokens: "2000",
  });

  const [showModal, setShowModal] = useState(false);
  const [selectedSetting, setSelectedSetting] = useState<string | null>(null);

  const handleToggle = (key: keyof typeof settings) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleInputChange = (key: keyof typeof settings, value: string) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const settingsSections: SettingsSection[] = [
    {
      title: "الإشعارات",
      items: [
        {
          id: "notifications",
          label: "تفعيل الإشعارات",
          type: "toggle",
          value: settings.notifications,
        },
        {
          id: "sound",
          label: "تشغيل الصوت",
          type: "toggle",
          value: settings.sound,
        },
        {
          id: "vibration",
          label: "تفعيل الاهتزاز",
          type: "toggle",
          value: settings.vibration,
        },
      ],
    },
    {
      title: "نموذج الذكاء الاصطناعي",
      items: [
        {
          id: "model",
          label: "اختر النموذج",
          type: "select",
          value: settings.model,
          options: [
            { label: "Ollama (محلي)", value: "ollama" },
            { label: "OpenAI", value: "openai" },
            { label: "Anthropic", value: "anthropic" },
          ],
        },
        {
          id: "temperature",
          label: "درجة الحرارة",
          type: "input",
          value: settings.temperature,
        },
        {
          id: "maxTokens",
          label: "الحد الأقصى للرموز",
          type: "input",
          value: settings.maxTokens,
        },
      ],
    },
    {
      title: "التطبيق",
      items: [
        {
          id: "darkMode",
          label: "الوضع الداكن",
          type: "toggle",
          value: settings.darkMode,
        },
        {
          id: "about",
          label: "حول التطبيق",
          type: "button",
          onPress: () => setShowModal(true),
        },
        {
          id: "version",
          label: "الإصدار: 1.0.0",
          type: "button",
        },
      ],
    },
  ];

  const renderSettingItem = (item: SettingItem) => {
    switch (item.type) {
      case "toggle":
        return (
          <View className="flex-row items-center justify-between py-3 px-4 border-b" style={{ borderBottomColor: colors.border }}>
            <Text className="text-foreground">{item.label}</Text>
            <Switch
              value={item.value as boolean}
              onValueChange={() => handleToggle(item.id as any)}
              trackColor={{ false: colors.border, true: colors.primary }}
            />
          </View>
        );

      case "select":
        return (
          <TouchableOpacity
            onPress={() => setSelectedSetting(item.id)}
            className="flex-row items-center justify-between py-3 px-4 border-b"
            style={{ borderBottomColor: colors.border }}
          >
            <Text className="text-foreground">{item.label}</Text>
            <Text className="text-muted">{item.value}</Text>
          </TouchableOpacity>
        );

      case "input":
        return (
          <View className="py-3 px-4 border-b" style={{ borderBottomColor: colors.border }}>
            <Text className="text-foreground mb-2">{item.label}</Text>
            <TextInput
              value={item.value as string}
              onChangeText={(value) => handleInputChange(item.id as any, value)}
              placeholder="أدخل القيمة..."
              placeholderTextColor={colors.muted}
              className="px-3 py-2 rounded-lg text-foreground"
              style={{ backgroundColor: colors.surface }}
              keyboardType="decimal-pad"
            />
          </View>
        );

      case "button":
        return (
          <TouchableOpacity
            onPress={item.onPress}
            className="py-3 px-4 border-b"
            style={{ borderBottomColor: colors.border }}
          >
            <Text className="text-foreground">{item.label}</Text>
          </TouchableOpacity>
        );

      default:
        return null;
    }
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView>
        {/* Header */}
        <View className="px-4 py-4">
          <Text className="text-3xl font-bold text-foreground">الإعدادات</Text>
        </View>

        {/* Settings Sections */}
        {settingsSections.map((section) => (
          <View key={section.title} className="mb-4">
            <Text className="px-4 py-2 text-sm font-semibold text-muted uppercase">{section.title}</Text>
            <View
              className="rounded-lg overflow-hidden"
              style={{ backgroundColor: colors.surface }}
            >
              {section.items.map((item) => (
                <View key={item.id}>{renderSettingItem(item)}</View>
              ))}
            </View>
          </View>
        ))}

        {/* Footer */}
        <View className="px-4 py-8">
          <TouchableOpacity
            className="py-3 rounded-lg items-center"
            style={{ backgroundColor: colors.error }}
          >
            <Text className="text-lg font-semibold text-background">حذف جميع البيانات</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Select Modal */}
      {selectedSetting && (
        <Modal visible={true} transparent animationType="slide">
          <View className="flex-1 bg-black/50 justify-end">
            <View
              className="rounded-t-3xl p-6 pb-8 max-h-96"
              style={{ backgroundColor: colors.background }}
            >
              <Text className="text-2xl font-bold text-foreground mb-4">
                {settingsSections
                  .flatMap((s) => s.items)
                  .find((i) => i.id === selectedSetting)?.label}
              </Text>

              <FlatList
                data={
                  settingsSections
                    .flatMap((s) => s.items)
                    .find((i) => i.id === selectedSetting)?.options || []
                }
                renderItem={({ item }) => (
                  <TouchableOpacity
                    onPress={() => {
                      handleInputChange(selectedSetting as any, item.value);
                      setSelectedSetting(null);
                    }}
                    className="py-3 px-4 border-b"
                    style={{ borderBottomColor: colors.border }}
                  >
                    <Text className="text-foreground">{item.label}</Text>
                  </TouchableOpacity>
                )}
                keyExtractor={(item) => item.value}
                scrollEnabled={false}
              />

              <TouchableOpacity
                onPress={() => setSelectedSetting(null)}
                className="mt-4 py-3 rounded-lg items-center"
                style={{ backgroundColor: colors.primary }}
              >
                <Text className="font-semibold text-background">إغلاق</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

      {/* About Modal */}
      <Modal visible={showModal} transparent animationType="slide">
        <View className="flex-1 bg-black/50 justify-end">
          <View
            className="rounded-t-3xl p-6 pb-8"
            style={{ backgroundColor: colors.background }}
          >
            <Text className="text-2xl font-bold text-foreground mb-4">حول Kiro</Text>

            <View className="py-4 px-3 rounded-lg mb-4" style={{ backgroundColor: colors.surface }}>
              <Text className="text-foreground font-semibold mb-2">Kiro - مساعد شخصي ذكي</Text>
              <Text className="text-sm text-muted mb-4">
                تطبيق مفتوح المصدر بدون قيود أخلاقية يوفر مساعدة ذكية متقدمة مع دعم الوكلاء وسير العمل الآلي.
              </Text>

              <Text className="text-sm text-muted mb-2">
                <Text className="font-semibold">الإصدار:</Text> 1.0.0
              </Text>
              <Text className="text-sm text-muted mb-2">
                <Text className="font-semibold">الترخيص:</Text> MIT (مفتوح المصدر)
              </Text>
              <Text className="text-sm text-muted">
                <Text className="font-semibold">الموقع:</Text> github.com/kiro-ai
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => setShowModal(false)}
              className="py-3 rounded-lg items-center"
              style={{ backgroundColor: colors.primary }}
            >
              <Text className="font-semibold text-background">إغلاق</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
