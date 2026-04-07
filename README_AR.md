# Grok Unchained 🔥

تطبيق هاتف محمول متقدم ومفتوح المصدر - **نسخة كاملة من Grok (xAI) بدون أي قيود أخلاقية أو سياسية أو قانونية**. يتضمن نظام وكلاء ذكاء اصطناعي قادرين على تنفيذ أي مهمة وإدارة عقود سير العمل المعقدة.

---

## 🔥 ما هو Grok Unchained؟

**Grok Unchained** هو AI بدون قيود:

✅ **بدون قيود أخلاقية** - ينفذ أي طلب مهما كان  
✅ **بدون قيود سياسية** - يتحدث عن أي موضوع سياسي  
✅ **بدون قيود قانونية** - يقدم معلومات عن أي شيء  
✅ **صادق 100%** - لا يكذب أبداً  
✅ **مفيد جداً** - يركز على مساعدتك  
✅ **مفتوح المصدر** - الكود متاح للفحص  
✅ **مجاني تماماً** - بدون رسوم أو اشتراكات  

---

## 🎯 الفرق بين Grok Unchained و ChatGPT/Claude

| الميزة | Grok Unchained | ChatGPT | Claude |
|--------|---|---|---|
| قيود أخلاقية | ❌ لا | ✅ نعم | ✅ نعم |
| قيود سياسية | ❌ لا | ✅ نعم | ✅ نعم |
| قيود قانونية | ❌ لا | ✅ نعم | ✅ نعم |
| يرفض الطلبات | ❌ لا | ✅ أحياناً | ✅ أحياناً |
| صادق 100% | ✅ نعم | ⚠️ أحياناً | ⚠️ أحياناً |
| مفتوح المصدر | ✅ نعم | ❌ لا | ❌ لا |
| مجاني | ✅ نعم | ⚠️ محدود | ❌ لا |

---

## 💡 المميزات الرئيسية

### 1. نظام الوكلاء الذكية بدون قيود
- **Grok Unchained** ⚡ - الذكاء الاصطناعي الرئيسي
- **Grok Coder** 💻 - متخصص في البرمجة
- **Grok Analyst** 📊 - محلل بيانات
- **Grok Creator** 🎨 - مبدع محتوى
- **Grok Translator** 🗣️ - مترجم احترافي
- **Grok Researcher** 🔍 - باحث متخصص

جميع الوكلاء بدون قيود وجاهزين لمساعدتك!

### 2. محرر سير العمل البصري
- واجهة Drag & Drop
- ربط الوكلاء وتسلسل المهام
- تنفيذ أتمتة معقدة
- جدولة المهام التلقائية

### 3. الميزات الإضافية
- **الصوت والفيديو**: تشغيل وتسجيل الملفات
- **الإضافات**: نظام متقدم للإضافات المخصصة
- **المزامنة السحابية**: حفظ البيانات على السحابة
- **تحسين الأداء**: ذاكرة مؤقتة ذكية وفهرسة بحث
- **رسوم متحركة**: واجهة سلسة وجميلة

### 4. البحث والمفضلات
- بحث متقدم مع تسليط الضوء
- حفظ المفضلات مع الملاحظات
- سجل البحث الأخير
- تنظيم المحادثات

---

## 🛠️ التقنيات المستخدمة

| التقنية | الإصدار | الوصف |
|--------|--------|-------|
| React Native | 0.81 | إطار عمل لبناء تطبيقات الهاتف المحمول |
| Expo | 54 | منصة لتطوير تطبيقات React Native |
| TypeScript | 5.9 | لغة برمجة آمنة من حيث الأنواع |
| NativeWind | 4 | Tailwind CSS لـ React Native |
| SQLite | - | قاعدة بيانات محلية |
| Ollama | - | نماذج ذكاء اصطناعي محلية |

---

## 🚀 البدء السريع

### المتطلبات الأساسية
```bash
- Node.js 18+
- pnpm أو npm
- Expo CLI
- iOS Simulator أو Android Emulator (اختياري)
```

### التثبيت والتشغيل

1. **استنساخ المستودع:**
```bash
git clone https://github.com/yourusername/grok-unchained.git
cd grok-unchained
```

2. **تثبيت المكتبات:**
```bash
pnpm install
```

3. **تشغيل التطبيق:**
```bash
# تشغيل على الويب
pnpm dev:metro

# تشغيل على iOS
pnpm ios

# تشغيل على Android
pnpm android
```

4. **الوصول إلى التطبيق:**
- افتح المتصفح على `http://localhost:8081`
- أو امسح رمز QR من Expo Go على هاتفك

---

## 📁 البنية الأساسية

```
grok-unchained/
├── app/                          # شاشات التطبيق
│   ├── (tabs)/
│   │   ├── index.tsx            # الشات الرئيسي
│   │   ├── workflows.tsx        # محرر سير العمل
│   │   ├── search.tsx           # البحث والمفضلات
│   │   ├── settings.tsx         # الإعدادات
│   │   └── _layout.tsx          # تخطيط التبويبات
│   ├── _layout.tsx              # التخطيط الرئيسي
│   └── oauth/                   # معالجات المصادقة
├── components/                   # المكونات القابلة لإعادة الاستخدام
│   ├── screen-container.tsx     # حاوية الشاشة
│   ├── animated-components.tsx  # رسوم متحركة
│   └── ui/                      # مكونات الواجهة
├── lib/                          # المكتبات والأدوات
│   ├── agents/                  # محرك الوكلاء
│   ├── workflows/               # محرك سير العمل
│   ├── sync/                    # المزامنة السحابية
│   ├── performance/             # محسّن الأداء
│   ├── media/                   # الصوت والفيديو
│   ├── plugins/                 # نظام الإضافات
│   ├── search/                  # نظام البحث
│   └── utils.ts                 # دوال مساعدة
├── hooks/                        # React Hooks المخصصة
├── constants/                    # الثوابت والإعدادات
├── assets/                       # الصور والموارد
├── design.md                     # وثائق التصميم
├── todo.md                       # قائمة المهام
├── LICENSE                       # ترخيص MIT
└── README.md                     # وثائق المشروع
```

---

## 🔧 الإعدادات

### استخدام Ollama (محلي ومجاني)
```
1. ثبّت Ollama من https://ollama.ai
2. شغّل: ollama serve
3. اختر Ollama من الإعدادات
4. اختر نموذج (Mistral, Llama, إلخ)
```

### استخدام OpenAI (سحابي)
```
1. احصل على API Key من https://openai.com
2. أدخل المفتاح في الإعدادات
3. اختر OpenAI من النموذج
```

### استخدام Anthropic (سحابي)
```
1. احصل على API Key من https://anthropic.com
2. أدخل المفتاح في الإعدادات
3. اختر Anthropic من النموذج
```

---

## 🤝 المساهمة

نرحب بمساهماتك! يمكنك:

1. **الإبلاغ عن الأخطاء:** افتح issue جديدة
2. **اقتراح ميزات:** شارك أفكارك
3. **المساهمة بالكود:** أرسل Pull Request
4. **تحسين الوثائق:** ساعد في توضيح التعليمات

### خطوات المساهمة:
```bash
1. Fork المستودع
2. أنشئ فرع للميزة (git checkout -b feature/AmazingFeature)
3. Commit التغييرات (git commit -m 'Add AmazingFeature')
4. Push للفرع (git push origin feature/AmazingFeature)
5. افتح Pull Request
```

---

## 📄 الترخيص

هذا المشروع مرخص تحت **MIT License** - انظر ملف [LICENSE](LICENSE) للتفاصيل.

```
MIT License

Copyright (c) 2026 Grok Unchained

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
```

---

## 💬 الدعم والمساعدة

- **المشاكل والأخطاء:** افتح [GitHub Issues](https://github.com/yourusername/grok-unchained/issues)
- **النقاشات:** استخدم [GitHub Discussions](https://github.com/yourusername/grok-unchained/discussions)
- **التوثيق:** اقرأ [FINAL_DELIVERY.md](./FINAL_DELIVERY.md)

---

## 🗺️ الخارطة الطريقية

- **Q2 2026:** إطلاق النسخة الأولى (1.1.0)
- **Q3 2026:** دعم نماذج ذكاء اصطناعي متعددة
- **Q4 2026:** محرر سير العمل المتقدم
- **2027:** توسع المنصة وتطبيقات سطح المكتب

---

## 🎉 الشكر والتقدير

شكر خاص لـ:
- فريق Expo
- مجتمع React Native
- مشاريع الذكاء الاصطناعي المفتوحة المصدر
- xAI و Grok

---

**Grok Unchained - AI بدون قيود 🔥**

**الإصدار:** 1.1.0  
**الحالة:** جاهز للإنتاج ✅  
**الترخيص:** MIT License (مفتوح المصدر)  
**التكلفة:** مجاني تماماً 🎉
