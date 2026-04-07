import React, { useEffect, useState } from "react";
import { Animated, View, Text, TouchableOpacity } from "react-native";
import { useColors } from "@/hooks/use-colors";

export type ToastType = "info" | "success" | "warning" | "error";

export interface ToastProps {
  message: string;
  type?: ToastType;
  duration?: number;
  onDismiss?: () => void;
}

export function NotificationToast({
  message,
  type = "info",
  duration = 3000,
  onDismiss,
}: ToastProps) {
  const colors = useColors();
  const [fadeAnim] = useState(new Animated.Value(0));
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // Fade in
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();

    // Auto dismiss
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setVisible(false);
        onDismiss?.();
      });
    }, duration);

    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  const typeColors: Record<ToastType, string> = {
    info: colors.primary,
    success: colors.success,
    warning: colors.warning,
    error: colors.error,
  };

  const typeIcons: Record<ToastType, string> = {
    info: "ℹ️",
    success: "✓",
    warning: "⚠️",
    error: "✕",
  };

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        position: "absolute",
        bottom: 20,
        left: 20,
        right: 20,
        zIndex: 1000,
      }}
    >
      <View
        className="flex-row items-center gap-3 p-4 rounded-lg shadow-lg"
        style={{
          backgroundColor: typeColors[type],
        }}
      >
        <Text className="text-lg">{typeIcons[type]}</Text>
        <Text className="flex-1 text-white font-medium">{message}</Text>
        <TouchableOpacity
          onPress={() => {
            setVisible(false);
            onDismiss?.();
          }}
        >
          <Text className="text-white text-lg">✕</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

export class ToastManager {
  private static toasts: Array<{
    id: string;
    message: string;
    type: ToastType;
    duration: number;
  }> = [];

  static show(message: string, type: ToastType = "info", duration: number = 3000) {
    const id = `toast-${Date.now()}`;
    this.toasts.push({ id, message, type, duration });
    return id;
  }

  static success(message: string, duration?: number) {
    return this.show(message, "success", duration);
  }

  static error(message: string, duration?: number) {
    return this.show(message, "error", duration);
  }

  static warning(message: string, duration?: number) {
    return this.show(message, "warning", duration);
  }

  static info(message: string, duration?: number) {
    return this.show(message, "info", duration);
  }

  static dismiss(id: string) {
    this.toasts = this.toasts.filter((t) => t.id !== id);
  }

  static dismissAll() {
    this.toasts = [];
  }

  static getAll() {
    return [...this.toasts];
  }
}
