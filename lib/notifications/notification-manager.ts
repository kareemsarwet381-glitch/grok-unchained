export type NotificationType = "info" | "success" | "warning" | "error" | "workflow";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
  data?: Record<string, unknown>;
}

export interface NotificationPreferences {
  enableNotifications: boolean;
  enableSound: boolean;
  enableVibration: boolean;
  enableWorkflowNotifications: boolean;
  enableErrorNotifications: boolean;
  quietHours?: {
    enabled: boolean;
    startTime: string; // HH:mm
    endTime: string; // HH:mm
  };
}

export class NotificationManager {
  private notifications: Map<string, Notification> = new Map();
  private preferences: NotificationPreferences = {
    enableNotifications: true,
    enableSound: true,
    enableVibration: true,
    enableWorkflowNotifications: true,
    enableErrorNotifications: true,
    quietHours: {
      enabled: false,
      startTime: "22:00",
      endTime: "08:00",
    },
  };
  private listeners: Set<(notification: Notification) => void> = new Set();
  private maxNotifications: number = 100;

  async sendNotification(
    type: NotificationType,
    title: string,
    message: string,
    data?: Record<string, unknown>
  ): Promise<Notification> {
    // التحقق من تفعيل الإشعارات
    if (!this.preferences.enableNotifications) {
      return this.createNotification(type, title, message, data);
    }

    // التحقق من ساعات الهدوء
    if (this.isInQuietHours()) {
      return this.createNotification(type, title, message, data);
    }

    const notification = this.createNotification(type, title, message, data);

    // تشغيل الصوت إذا كان مفعلاً
    if (this.preferences.enableSound) {
      this.playSound(type);
    }

    // تشغيل الاهتزاز إذا كان مفعلاً
    if (this.preferences.enableVibration) {
      this.triggerVibration(type);
    }

    // إخطار المستمعين
    this.notifyListeners(notification);

    return notification;
  }

  private createNotification(
    type: NotificationType,
    title: string,
    message: string,
    data?: Record<string, unknown>
  ): Notification {
    const id = `notif-${Date.now()}-${Math.random().toString(36).substring(7)}`;
    const notification: Notification = {
      id,
      type,
      title,
      message,
      timestamp: new Date(),
      read: false,
      data,
    };

    this.notifications.set(id, notification);

    // حذف الإشعارات القديمة إذا تجاوزنا الحد الأقصى
    if (this.notifications.size > this.maxNotifications) {
      this.pruneNotifications();
    }

    return notification;
  }

  private isInQuietHours(): boolean {
    if (!this.preferences.quietHours?.enabled) return false;

    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    const startTime = this.preferences.quietHours.startTime;
    const endTime = this.preferences.quietHours.endTime;

    if (startTime < endTime) {
      return currentTime >= startTime && currentTime < endTime;
    } else {
      return currentTime >= startTime || currentTime < endTime;
    }
  }

  private playSound(type: NotificationType): void {
    // محاكاة تشغيل الصوت
    const sounds: Record<NotificationType, string> = {
      info: "beep",
      success: "ding",
      warning: "alert",
      error: "error",
      workflow: "notification",
    };
    // يمكن تكامل expo-audio هنا
  }

  private triggerVibration(type: NotificationType): void {
    // محاكاة الاهتزاز
    const patterns: Record<NotificationType, number[]> = {
      info: [50],
      success: [100, 50, 100],
      warning: [100, 100, 100],
      error: [200, 100, 200],
      workflow: [50, 50, 50],
    };
    // يمكن تكامل expo-haptics هنا
  }

  private notifyListeners(notification: Notification): void {
    for (const listener of this.listeners) {
      listener(notification);
    }
  }

  private pruneNotifications(): void {
    // حذف أقدم 20% من الإشعارات
    const toDelete = Math.floor(this.maxNotifications * 0.2);
    const sorted = Array.from(this.notifications.values()).sort(
      (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
    );

    for (let i = 0; i < toDelete; i++) {
      this.notifications.delete(sorted[i].id);
    }
  }

  markAsRead(notificationId: string): boolean {
    const notification = this.notifications.get(notificationId);
    if (notification) {
      notification.read = true;
      return true;
    }
    return false;
  }

  markAllAsRead(): void {
    for (const notification of this.notifications.values()) {
      notification.read = true;
    }
  }

  deleteNotification(notificationId: string): boolean {
    return this.notifications.delete(notificationId);
  }

  clearAll(): void {
    this.notifications.clear();
  }

  getNotifications(unreadOnly: boolean = false): Notification[] {
    const notifications = Array.from(this.notifications.values());
    if (unreadOnly) {
      return notifications.filter((n) => !n.read);
    }
    return notifications.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  getUnreadCount(): number {
    return Array.from(this.notifications.values()).filter((n) => !n.read).length;
  }

  subscribe(listener: (notification: Notification) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  setPreferences(preferences: Partial<NotificationPreferences>): void {
    Object.assign(this.preferences, preferences);
  }

  getPreferences(): NotificationPreferences {
    return { ...this.preferences };
  }

  async sendWorkflowNotification(workflowName: string, status: "completed" | "failed"): Promise<Notification> {
    const title = `سير العمل: ${workflowName}`;
    const message = status === "completed" ? "تم إكمال سير العمل بنجاح" : "فشل سير العمل";

    return this.sendNotification("workflow", title, message, {
      workflowName,
      status,
    });
  }

  async sendErrorNotification(error: string): Promise<Notification> {
    return this.sendNotification("error", "خطأ", error);
  }

  async sendSuccessNotification(message: string): Promise<Notification> {
    return this.sendNotification("success", "نجاح", message);
  }

  getStats() {
    const notifications = Array.from(this.notifications.values());
    return {
      total: notifications.length,
      unread: notifications.filter((n) => !n.read).length,
      byType: {
        info: notifications.filter((n) => n.type === "info").length,
        success: notifications.filter((n) => n.type === "success").length,
        warning: notifications.filter((n) => n.type === "warning").length,
        error: notifications.filter((n) => n.type === "error").length,
        workflow: notifications.filter((n) => n.type === "workflow").length,
      },
    };
  }
}
