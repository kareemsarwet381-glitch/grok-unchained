# Grok Unchained - Termux Commands

## الأوامر الجاهزة للتشغيل في Termux

### 1️⃣ المتطلبات الأولية (تشغيل مرة واحدة فقط)

```bash
# تحديث Termux
pkg update && pkg upgrade -y

# تثبيت المتطلبات
pkg install nodejs git python -y

# تثبيت pnpm
npm install -g pnpm

# تثبيت EAS CLI
npm install -g eas-cli
```

### 2️⃣ Clone والإعداد

```bash
# انسخ هذا الأمر واستبدل YOUR_USERNAME برابط مستودعك
git clone https://github.com/YOUR_USERNAME/grok-unchained.git
cd grok-unchained

# تثبيت المكتبات
pnpm install
```

### 3️⃣ تسجيل الدخول (مرة واحدة)

```bash
# تسجيل الدخول إلى Expo
eas login

# أو إذا كنت تريد استخدام حساب محلي:
# npx expo login
```

### 4️⃣ البناء والتشغيل

#### خيار 1: بناء APK (الأفضل للتثبيت على الجهاز)
```bash
# بناء APK للـ preview
eas build --platform android --profile preview

# أو للـ development
eas build --platform android --profile development
```

#### خيار 2: التشغيل المباشر (للاختبار السريع)
```bash
# تشغيل التطبيق محلياً
pnpm dev

# ثم افتح Expo Go على جهازك وامسح QR code
```

#### خيار 3: بناء APK محلي (بدون EAS)
```bash
# تثبيت Android SDK (اختياري)
pkg install android-tools -y

# بناء APK محلي
npx expo build:android --local
```

### 5️⃣ بعد اكتمال البناء

```bash
# تحميل APK من الرابط المعطى
# أو استخدم:
# wget <APK_URL> -O grok-unchained.apk

# تثبيت APK على الجهاز
adb install grok-unchained.apk

# أو انسخ الملف يدويًا إلى الجهاز وثبته
```

## الأوامر السريعة (Copy & Paste)

### كل شيء في أمر واحد (للمبتدئين):
```bash
pkg update && pkg upgrade -y && \
pkg install nodejs git python -y && \
npm install -g pnpm eas-cli && \
git clone https://github.com/YOUR_USERNAME/grok-unchained.git && \
cd grok-unchained && \
pnpm install && \
eas login
```

### بناء سريع بعد الإعداد:
```bash
cd grok-unchained && \
pnpm install && \
eas build --platform android --profile preview
```

## استكشاف الأخطاء

### إذا حدث خطأ في التثبيت:
```bash
# مسح cache
pnpm store prune

# إعادة التثبيت
pnpm install --force
```

### إذا حدث خطأ في البناء:
```bash
# تحديث EAS CLI
npm install -g eas-cli@latest

# تسجيل الدخول مرة أخرى
eas logout && eas login

# محاولة البناء مرة أخرى
eas build --platform android --profile preview
```

### إذا لم يعمل Expo Go:
```bash
# تحديث Expo CLI
npm install -g expo@latest

# تشغيل مع إعادة تعيين
expo start --clear
```

## معلومات مهمة

- **Git Clone URL:** `https://github.com/YOUR_USERNAME/grok-unchained.git`
- **الإصدار:** 1.1.0
- **الترخيص:** MIT
- **المتطلبات:** Node.js 16+, npm/pnpm, git

## ملاحظات

- تأكد من استبدال `YOUR_USERNAME` برابط مستودعك الفعلي
- قد يستغرق البناء الأول 10-20 دقيقة
- تأكد من اتصالك بالإنترنت أثناء البناء
- احفظ رابط APK بعد اكتمال البناء

---

**تم إنشاؤه:** 2026-04-07
**الحالة:** جاهز للإنتاج ✅
