import { ScrollView, Text, View, TouchableOpacity, FlatList } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useState, useEffect } from "react";

interface Agent {
  id: string;
  name: string;
  description: string;
  status: "online" | "offline" | "busy";
  type: string;
}

interface Task {
  id: string;
  title: string;
  agent: string;
  status: "completed" | "running" | "pending";
  timestamp: string;
}

export default function HomeScreen() {
  const colors = useColors();
  const [agents, setAgents] = useState<Agent[]>([
    {
      id: "1",
      name: "Research Agent",
      description: "متخصص في البحث والتحليل",
      status: "online",
      type: "research",
    },
    {
      id: "2",
      name: "Code Agent",
      description: "متخصص في البرمجة والتطوير",
      status: "online",
      type: "coding",
    },
    {
      id: "3",
      name: "Creative Agent",
      description: "متخصص في الإبداع والتصميم",
      status: "offline",
      type: "creative",
    },
  ]);

  const [tasks, setTasks] = useState<Task[]>([
    {
      id: "1",
      title: "تحليل البيانات",
      agent: "Research Agent",
      status: "completed",
      timestamp: "منذ ساعة",
    },
    {
      id: "2",
      title: "كتابة الكود",
      agent: "Code Agent",
      status: "running",
      timestamp: "جاري التنفيذ",
    },
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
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

  const getTaskStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return colors.success;
      case "running":
        return colors.warning;
      case "pending":
        return colors.muted;
      default:
        return colors.muted;
    }
  };

  const renderAgentCard = (agent: Agent) => (
    <TouchableOpacity key={agent.id} activeOpacity={0.7}>
      <View
        className="bg-surface rounded-2xl p-4 mb-3 border"
        style={{ borderColor: colors.border }}
      >
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-lg font-semibold text-foreground flex-1">
            {agent.name}
          </Text>
          <View
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: getStatusColor(agent.status) }}
          />
        </View>
        <Text className="text-sm text-muted mb-2">{agent.description}</Text>
        <View className="flex-row items-center justify-between">
          <Text className="text-xs text-muted">{agent.type}</Text>
          <Text className="text-xs font-medium text-primary">
            {agent.status === "online" ? "متصل" : "غير متصل"}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderTaskItem = (task: Task) => (
    <View
      key={task.id}
      className="bg-surface rounded-xl p-3 mb-2 flex-row items-center justify-between border"
      style={{ borderColor: colors.border }}
    >
      <View className="flex-1">
        <Text className="text-sm font-medium text-foreground">{task.title}</Text>
        <Text className="text-xs text-muted mt-1">{task.agent}</Text>
      </View>
      <View className="flex-row items-center gap-2">
        <View
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: getTaskStatusColor(task.status) }}
        />
        <Text className="text-xs text-muted">{task.timestamp}</Text>
      </View>
    </View>
  );

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* Header */}
        <View className="px-6 pt-6 pb-4">
          <Text className="text-3xl font-bold text-foreground">Manus</Text>
          <Text className="text-sm text-muted mt-1">
            نظام الوكلاء الذكية المفتوح المصدر
          </Text>
        </View>

        {/* Stats */}
        <View className="px-6 pb-6 flex-row gap-3">
          <View
            className="flex-1 rounded-xl p-4"
            style={{ backgroundColor: colors.primary }}
          >
            <Text className="text-2xl font-bold text-background">
              {agents.length}
            </Text>
            <Text className="text-xs text-background mt-1">وكلاء متاحة</Text>
          </View>
          <View
            className="flex-1 rounded-xl p-4"
            style={{ backgroundColor: colors.success }}
          >
            <Text className="text-2xl font-bold text-background">
              {tasks.filter((t) => t.status === "completed").length}
            </Text>
            <Text className="text-xs text-background mt-1">مهام مكتملة</Text>
          </View>
        </View>

        {/* Active Agents */}
        <View className="px-6 pb-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-semibold text-foreground">
              الوكلاء النشطة
            </Text>
            <TouchableOpacity>
              <Text className="text-sm text-primary font-medium">عرض الكل</Text>
            </TouchableOpacity>
          </View>
          {agents.map(renderAgentCard)}
        </View>

        {/* Recent Tasks */}
        <View className="px-6 pb-8">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-semibold text-foreground">
              المهام الأخيرة
            </Text>
            <TouchableOpacity>
              <Text className="text-sm text-primary font-medium">عرض الكل</Text>
            </TouchableOpacity>
          </View>
          {tasks.length > 0 ? (
            tasks.map(renderTaskItem)
          ) : (
            <View className="items-center justify-center py-8">
              <Text className="text-sm text-muted">لا توجد مهام بعد</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Floating Action Button */}
      <View className="absolute bottom-6 right-6">
        <TouchableOpacity
          className="w-14 h-14 rounded-full items-center justify-center"
          style={{ backgroundColor: colors.primary }}
          activeOpacity={0.8}
        >
          <Text className="text-2xl text-background">+</Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}
