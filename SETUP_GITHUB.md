# Grok Unchained - GitHub Setup Guide

## خطوات إنشاء المستودع على GitHub

### الخطوة 1: إنشاء مستودع جديد على GitHub
1. اذهب إلى https://github.com/new
2. اسم المستودع: `grok-unchained`
3. الوصف: `Grok Unchained - AI Assistant without restrictions. Open source, free, and powerful.`
4. اختر: Public
5. اترك الخيارات الأخرى كما هي
6. اضغط "Create repository"

### الخطوة 2: Clone الأوامر المطلوبة

بعد إنشاء المستودع، ستحصل على رابط مثل:
```
https://github.com/YOUR_USERNAME/grok-unchained.git
```

### الخطوة 3: Push المشروع إلى GitHub

```bash
cd /home/ubuntu/manus-clone-mobile

# إضافة remote
git remote add origin https://github.com/YOUR_USERNAME/grok-unchained.git

# إضافة جميع الملفات
git add .

# Commit
git commit -m "Initial commit: Grok Unchained v1.1.0 - AI without restrictions"

# Push إلى GitHub
git branch -M main
git push -u origin main
```

## أوامر Termux للبناء والتثبيت

### المتطلبات الأولية:
```bash
# تحديث Termux
pkg update && pkg upgrade -y

# تثبيت Node.js و npm
pkg install nodejs -y

# تثبيت git
pkg install git -y

# تثبيت pnpm
npm install -g pnpm
```

### Clone والإعداد:
```bash
# Clone المشروع
git clone https://github.com/YOUR_USERNAME/grok-unchained.git
cd grok-unchained

# تثبيت المكتبات
pnpm install

# تثبيت EAS CLI
pnpm add -g eas-cli

# تسجيل الدخول إلى Expo
eas login
```

### البناء:
```bash
# بناء APK للـ preview
eas build --platform android --profile preview

# أو للـ development
eas build --platform android --profile development
```

### التثبيت المباشر:
```bash
# بعد اكتمال البناء، ستحصل على رابط APK
# قم بتحميل الملف وتثبيته على الجهاز

# أو استخدم Expo Go للاختبار السريع
pnpm dev
```

## معلومات المشروع

- **الاسم:** Grok Unchained
- **الإصدار:** 1.1.0
- **الترخيص:** MIT
- **الحالة:** مفتوح المصدر
- **الميزات:**
  - نظام وكلاء ذكي بدون قيود
  - محرر سير عمل بصري
  - مزامنة سحابية
  - تسجيل صوتي
  - دعم الملفات والمرفقات
  - أداء محسّن
  - رسوم متحركة سلسة

## الدعم والمساهمة

- **GitHub Issues:** للإبلاغ عن الأخطاء والميزات الجديدة
- **Pull Requests:** للمساهمة في تطوير المشروع
- **الترخيص:** MIT - مفتوح للاستخدام التجاري والشخصي

---

**ملاحظة:** تأكد من استبدال `YOUR_USERNAME` برابط مستودعك الفعلي على GitHub.
