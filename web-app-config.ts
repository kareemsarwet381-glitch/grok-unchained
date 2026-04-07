/**
 * تكوين تطبيق الويب المتزامن
 * يتم استخدام هذا الملف لتوليد نسخة ويب من التطبيق
 */

export const webAppConfig = {
  // معلومات التطبيق
  app: {
    name: "Kiro Web",
    version: "1.0.0",
    description: "Kiro - Personal AI Assistant (Web Version)",
    url: "https://kiro-web.app",
  },

  // الميزات المتاحة
  features: {
    chat: true,
    workflows: true,
    search: true,
    settings: true,
    audioVideo: true,
    plugins: true,
    cloudSync: true,
    darkMode: true,
    multiLanguage: true,
  },

  // إعدادات المزامنة
  sync: {
    enabled: true,
    interval: 5 * 60 * 1000, // 5 دقائق
    provider: "supabase", // firebase أو supabase
    autoSync: true,
  },

  // إعدادات الأداء
  performance: {
    cacheSize: 100, // MB
    enableServiceWorker: true,
    enableOfflineMode: true,
    compressionLevel: 6,
  },

  // إعدادات الأمان
  security: {
    enableEncryption: true,
    enableTwoFactor: true,
    sessionTimeout: 30 * 60 * 1000, // 30 دقيقة
    requireHttps: true,
  },

  // الخوادم المدعومة
  servers: {
    api: {
      local: "http://localhost:3000",
      production: "https://api.kiro-ai.com",
    },
    sync: {
      local: "http://localhost:5432",
      production: "https://sync.kiro-ai.com",
    },
  },

  // النماذج المدعومة
  models: {
    local: ["ollama", "mistral", "llama"],
    cloud: ["openai", "anthropic", "cohere"],
  },

  // اللغات المدعومة
  languages: ["ar", "en", "fr", "de", "es"],

  // المظاهر المدعومة
  themes: ["light", "dark", "auto"],
};

/**
 * إعدادات الويب الإضافية
 */
export const webSpecificConfig = {
  // إعدادات PWA
  pwa: {
    enabled: true,
    name: "Kiro AI Assistant",
    shortName: "Kiro",
    startUrl: "/",
    display: "standalone",
    orientation: "portrait-primary",
    backgroundColor: "#ffffff",
    themeColor: "#0a7ea4",
  },

  // إعدادات الخادم
  server: {
    port: 3001,
    host: "0.0.0.0",
    cors: {
      enabled: true,
      origins: ["http://localhost:3000", "https://kiro-web.app"],
    },
  },

  // إعدادات قاعدة البيانات
  database: {
    type: "postgresql",
    host: "localhost",
    port: 5432,
    name: "kiro_web",
    ssl: true,
  },

  // إعدادات التخزين
  storage: {
    type: "s3",
    bucket: "kiro-web-storage",
    region: "us-east-1",
    publicUrl: "https://storage.kiro-ai.com",
  },

  // إعدادات البريد الإلكتروني
  email: {
    provider: "sendgrid",
    from: "noreply@kiro-ai.com",
    templates: {
      verification: "verification-email",
      resetPassword: "reset-password",
      notification: "notification",
    },
  },

  // إعدادات التحليلات
  analytics: {
    enabled: true,
    provider: "google-analytics",
    trackingId: "UA-XXXXXXXXX-X",
  },

  // إعدادات المراقبة
  monitoring: {
    enabled: true,
    provider: "sentry",
    dsn: "https://xxxxx@xxxxx.ingest.sentry.io/xxxxx",
  },
};

/**
 * إعدادات المزامنة بين الويب والجوال
 */
export const syncConfig = {
  // نقاط النهاية
  endpoints: {
    conversations: "/api/sync/conversations",
    workflows: "/api/sync/workflows",
    settings: "/api/sync/settings",
    favorites: "/api/sync/favorites",
  },

  // استراتيجية المزامنة
  strategy: {
    type: "bidirectional", // one-way أو bidirectional
    conflictResolution: "latest-wins", // latest-wins أو manual
    batchSize: 100,
    timeout: 30000, // 30 ثانية
  },

  // التشفير
  encryption: {
    enabled: true,
    algorithm: "AES-256-GCM",
    keyDerivation: "PBKDF2",
  },
};

export default webAppConfig;
