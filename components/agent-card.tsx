import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useColors } from "@/hooks/use-colors";

interface AgentCardProps {
  name: string;
  description: string;
  status: "online" | "offline" | "busy";
  type: string;
  onPress?: () => void;
}

export function AgentCard({
  name,
  description,
  status,
  type,
  onPress,
}: AgentCardProps) {
  const colors = useColors();

  const getStatusColor = (s: string) => {
    switch (s) {
      case "online":
        return colors.success;
      case "offline":
        return colors.error;
      case "busy":
        return colors.warning;
      default:
        return colors.muted;
    }
  };

  const getStatusLabel = (s: string) => {
    switch (s) {
      case "online":
        return "متصل";
      case "offline":
        return "غير متصل";
      case "busy":
        return "مشغول";
      default:
        return "غير معروف";
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      className="rounded-2xl p-4 mb-3 border"
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
      }}
    >
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-lg font-semibold text-foreground flex-1">
          {name}
        </Text>
        <View
          className="w-3 h-3 rounded-full"
          style={{ backgroundColor: getStatusColor(status) }}
        />
      </View>

      <Text className="text-sm text-muted mb-3">{description}</Text>

      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <View
            className="px-3 py-1 rounded-full"
            style={{ backgroundColor: colors.primary }}
          >
            <Text className="text-xs font-medium text-background">{type}</Text>
          </View>
        </View>
        <Text className="text-xs font-medium text-primary">
          {getStatusLabel(status)}
        </Text>
      </View>
    </TouchableOpacity>
  );
}
