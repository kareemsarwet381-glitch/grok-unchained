import React, { useEffect } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  interpolate,
  Extrapolate,
} from "react-native-reanimated";
import { useColors } from "@/hooks/use-colors";

/**
 * مكون زر مع رسوم متحركة
 */
export function AnimatedButton({
  onPress,
  children,
  style,
}: {
  onPress: () => void;
  children: React.ReactNode;
  style?: any;
}) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const colors = useColors();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const handlePressIn = () => {
    scale.value = withTiming(0.95, { duration: 100 });
    opacity.value = withTiming(0.8, { duration: 100 });
  };

  const handlePressOut = () => {
    scale.value = withTiming(1, { duration: 100 });
    opacity.value = withTiming(1, { duration: 100 });
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={{ overflow: "hidden" }}
    >
      <Animated.View
        style={[
          {
            backgroundColor: colors.primary,
            paddingVertical: 12,
            paddingHorizontal: 24,
            borderRadius: 12,
          },
          animatedStyle,
          style,
        ]}
      >
        <Text className="text-center font-semibold text-background">{children}</Text>
      </Animated.View>
    </Pressable>
  );
}

/**
 * مكون بطاقة مع رسوم متحركة
 */
export function AnimatedCard({
  children,
  style,
  delay = 0,
}: {
  children: React.ReactNode;
  style?: any;
  delay?: number;
}) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);
  const colors = useColors();

  useEffect(() => {
    setTimeout(() => {
      opacity.value = withTiming(1, { duration: 500 });
      translateY.value = withTiming(0, { duration: 500 });
    }, delay);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: 16,
          padding: 16,
          marginBottom: 12,
          borderWidth: 1,
          borderColor: colors.border,
        },
        animatedStyle,
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}

/**
 * مكون رسالة محادثة مع رسوم متحركة
 */
export function AnimatedMessage({
  text,
  isUser,
  delay = 0,
}: {
  text: string;
  isUser: boolean;
  delay?: number;
}) {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.8);
  const colors = useColors();

  useEffect(() => {
    setTimeout(() => {
      opacity.value = withTiming(1, { duration: 300 });
      scale.value = withTiming(1, { duration: 300 });
    }, delay);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[
        {
          alignSelf: isUser ? "flex-end" : "flex-start",
          maxWidth: "85%",
          marginBottom: 8,
        },
        animatedStyle,
      ]}
    >
      <View
        style={{
          backgroundColor: isUser ? colors.primary : colors.surface,
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 12,
          borderBottomLeftRadius: isUser ? 12 : 2,
          borderBottomRightRadius: isUser ? 2 : 12,
        }}
      >
        <Text
          style={{
            color: isUser ? colors.background : colors.foreground,
            fontSize: 14,
            lineHeight: 20,
          }}
        >
          {text}
        </Text>
      </View>
    </Animated.View>
  );
}

/**
 * مكون مؤشر تحميل مع رسوم متحركة
 */
export function AnimatedLoader({ size = 40 }: { size?: number }) {
  const rotation = useSharedValue(0);
  const colors = useColors();

  useEffect(() => {
    const animate = () => {
      rotation.value = withTiming(360, { duration: 1000 }, () => {
        rotation.value = 0;
        animate();
      });
    };
    animate();
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <Animated.View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 3,
          borderColor: colors.border,
          borderTopColor: colors.primary,
        },
        animatedStyle,
      ]}
    />
  );
}

/**
 * مكون انتقال الشاشة
 */
export function ScreenTransition({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  const opacity = useSharedValue(0);
  const translateX = useSharedValue(50);

  useEffect(() => {
    setTimeout(() => {
      opacity.value = withTiming(1, { duration: 400 });
      translateX.value = withTiming(0, { duration: 400 });
    }, delay);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: translateX.value }],
  }));

  return <Animated.View style={[{ flex: 1 }, animatedStyle]}>{children}</Animated.View>;
}

/**
 * مكون تأثير الموجة عند الضغط
 */
export function RippleButton({
  onPress,
  children,
  style,
}: {
  onPress: () => void;
  children: React.ReactNode;
  style?: any;
}) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(1);
  const colors = useColors();

  const handlePress = () => {
    scale.value = withTiming(1, { duration: 600 });
    opacity.value = withTiming(0, { duration: 600 });
    setTimeout(onPress, 100);
  };

  const rippleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Pressable onPress={handlePress} style={{ overflow: "hidden" }}>
      <View
        style={[
          {
            backgroundColor: colors.surface,
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderRadius: 8,
          },
          style,
        ]}
      >
        <Text className="text-center font-semibold text-foreground">{children}</Text>

        <Animated.View
          style={[
            {
              position: "absolute",
              width: 100,
              height: 100,
              borderRadius: 50,
              backgroundColor: colors.primary,
              top: "50%",
              left: "50%",
              marginLeft: -50,
              marginTop: -50,
            },
            rippleStyle,
          ]}
        />
      </View>
    </Pressable>
  );
}

/**
 * مكون قائمة مع رسوم متحركة
 */
export function AnimatedList({
  items,
  renderItem,
  itemDelay = 50,
}: {
  items: any[];
  renderItem: (item: any, index: number) => React.ReactNode;
  itemDelay?: number;
}) {
  return (
    <View>
      {items.map((item, index) => (
        <AnimatedCard key={item.id} delay={index * itemDelay}>
          {renderItem(item, index)}
        </AnimatedCard>
      ))}
    </View>
  );
}

/**
 * مكون تأثير التلاشي
 */
export function FadeInView({
  children,
  duration = 500,
  delay = 0,
}: {
  children: React.ReactNode;
  duration?: number;
  delay?: number;
}) {
  const opacity = useSharedValue(0);

  useEffect(() => {
    setTimeout(() => {
      opacity.value = withTiming(1, { duration });
    }, delay);
  }, [duration, delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return <Animated.View style={animatedStyle}>{children}</Animated.View>;
}

/**
 * مكون تأثير الانزلاق
 */
export function SlideInView({
  children,
  direction = "left",
  duration = 500,
  delay = 0,
}: {
  children: React.ReactNode;
  direction?: "left" | "right" | "up" | "down";
  duration?: number;
  delay?: number;
}) {
  const translateValue = useSharedValue(
    direction === "left" ? -50 : direction === "right" ? 50 : direction === "up" ? 50 : -50
  );
  const opacity = useSharedValue(0);

  useEffect(() => {
    setTimeout(() => {
      translateValue.value = withTiming(0, { duration });
      opacity.value = withTiming(1, { duration });
    }, delay);
  }, [duration, delay]);

  const animatedStyle = useAnimatedStyle(() => {
    const isVertical = direction === "up" || direction === "down";
    return {
      opacity: opacity.value,
      transform: isVertical
        ? [{ translateY: translateValue.value }]
        : [{ translateX: translateValue.value }],
    };
  });

  return <Animated.View style={animatedStyle}>{children}</Animated.View>;
}
