import React, { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, FlatList, Modal, TextInput } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

interface WorkflowNode {
  id: string;
  type: string;
  label: string;
  position: { x: number; y: number };
}

interface Workflow {
  id: string;
  name: string;
  description: string;
  nodes: WorkflowNode[];
  isActive: boolean;
}

export default function WorkflowsScreen() {
  const colors = useColors();
  const [workflows, setWorkflows] = useState<Workflow[]>([
    {
      id: "wf-1",
      name: "البحث والتحليل",
      description: "بحث عن معلومة وتحليلها",
      nodes: [],
      isActive: false,
    },
    {
      id: "wf-2",
      name: "الترجمة والتلخيص",
      description: "ترجمة نص وتلخيصه",
      nodes: [],
      isActive: false,
    },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [newWorkflowName, setNewWorkflowName] = useState("");
  const [selectedWorkflow, setSelectedWorkflow] = useState<Workflow | null>(null);

  const handleCreateWorkflow = () => {
    if (newWorkflowName.trim()) {
      const newWorkflow: Workflow = {
        id: `wf-${Date.now()}`,
        name: newWorkflowName,
        description: "",
        nodes: [],
        isActive: false,
      };
      setWorkflows([...workflows, newWorkflow]);
      setNewWorkflowName("");
      setShowModal(false);
    }
  };

  const handleDeleteWorkflow = (id: string) => {
    setWorkflows(workflows.filter((w) => w.id !== id));
  };

  const renderWorkflowCard = ({ item }: { item: Workflow }) => (
    <TouchableOpacity
      onPress={() => setSelectedWorkflow(item)}
      className="mb-3 p-4 rounded-xl border"
      style={{
        backgroundColor: colors.surface,
        borderColor: item.isActive ? colors.primary : colors.border,
        borderWidth: 2,
      }}
    >
      <View className="flex-row justify-between items-start mb-2">
        <View className="flex-1">
          <Text className="text-lg font-bold text-foreground">{item.name}</Text>
          <Text className="text-sm text-muted mt-1">{item.description || "بدون وصف"}</Text>
        </View>
        <View
          className="px-3 py-1 rounded-full"
          style={{ backgroundColor: item.isActive ? colors.primary : colors.border }}
        >
          <Text className={`text-xs font-semibold ${item.isActive ? "text-background" : "text-muted"}`}>
            {item.isActive ? "نشط" : "معطل"}
          </Text>
        </View>
      </View>

      <View className="flex-row gap-2 mt-3">
        <TouchableOpacity
          className="flex-1 py-2 rounded-lg items-center"
          style={{ backgroundColor: colors.primary }}
        >
          <Text className="text-sm font-semibold text-background">تحرير</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 py-2 rounded-lg items-center"
          style={{ backgroundColor: colors.error }}
          onPress={() => handleDeleteWorkflow(item.id)}
        >
          <Text className="text-sm font-semibold text-background">حذف</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <ScreenContainer className="p-4">
      {/* Header */}
      <View className="mb-6">
        <Text className="text-3xl font-bold text-foreground">سير العمل</Text>
        <Text className="text-sm text-muted mt-2">أنشئ وأدر سير العمل التلقائي</Text>
      </View>

      {/* Create Button */}
      <TouchableOpacity
        onPress={() => setShowModal(true)}
        className="mb-6 py-3 rounded-lg items-center"
        style={{ backgroundColor: colors.primary }}
      >
        <Text className="text-lg font-semibold text-background">+ إنشاء سير عمل جديد</Text>
      </TouchableOpacity>

      {/* Workflows List */}
      <FlatList
        data={workflows}
        renderItem={renderWorkflowCard}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        ListEmptyComponent={
          <View className="py-8 items-center">
            <Text className="text-muted text-center">لا توجد سير عمل حالياً</Text>
            <Text className="text-sm text-muted mt-2">ابدأ بإنشاء سير عمل جديد</Text>
          </View>
        }
      />

      {/* Create Workflow Modal */}
      <Modal visible={showModal} transparent animationType="slide">
        <View className="flex-1 bg-black/50 justify-end">
          <View
            className="rounded-t-3xl p-6 pb-8"
            style={{ backgroundColor: colors.background }}
          >
            <View className="mb-6">
              <Text className="text-2xl font-bold text-foreground mb-2">سير عمل جديد</Text>
              <Text className="text-sm text-muted">أدخل اسم سير العمل</Text>
            </View>

            <TextInput
              value={newWorkflowName}
              onChangeText={setNewWorkflowName}
              placeholder="اسم سير العمل..."
              placeholderTextColor={colors.muted}
              className="px-4 py-3 rounded-lg text-foreground mb-4"
              style={{ backgroundColor: colors.surface }}
            />

            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => {
                  setShowModal(false);
                  setNewWorkflowName("");
                }}
                className="flex-1 py-3 rounded-lg items-center"
                style={{ backgroundColor: colors.surface }}
              >
                <Text className="font-semibold text-foreground">إلغاء</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleCreateWorkflow}
                className="flex-1 py-3 rounded-lg items-center"
                style={{ backgroundColor: colors.primary }}
              >
                <Text className="font-semibold text-background">إنشاء</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Workflow Details Modal */}
      {selectedWorkflow && (
        <Modal visible={true} transparent animationType="slide">
          <View className="flex-1 bg-black/50 justify-end">
            <View
              className="rounded-t-3xl p-6 pb-8 max-h-96"
              style={{ backgroundColor: colors.background }}
            >
              <Text className="text-2xl font-bold text-foreground mb-4">{selectedWorkflow.name}</Text>

              <ScrollView className="mb-4">
                <View className="py-4 px-3 rounded-lg" style={{ backgroundColor: colors.surface }}>
                  <Text className="text-sm text-muted mb-2">العقد: {selectedWorkflow.nodes.length}</Text>
                  <Text className="text-sm text-muted">الحالة: {selectedWorkflow.isActive ? "نشط" : "معطل"}</Text>
                </View>
              </ScrollView>

              <TouchableOpacity
                onPress={() => setSelectedWorkflow(null)}
                className="py-3 rounded-lg items-center"
                style={{ backgroundColor: colors.primary }}
              >
                <Text className="font-semibold text-background">إغلاق</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </ScreenContainer>
  );
}
