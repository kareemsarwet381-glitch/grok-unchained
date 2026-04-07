# بناء APK لتطبيق Kiro

## المتطلبات

- Node.js 18+ و npm/pnpm
- Java Development Kit (JDK) 11+
- Android SDK
- Expo CLI

## خطوات البناء

### 1. تثبيت المتطلبات

```bash
cd /home/ubuntu/manus-clone-mobile

# تثبيت المكتبات
pnpm install

# تثبيت EAS CLI
pnpm add -D eas-cli
```

### 2. إعداد البناء

```bash
# تهيئة EAS
pnpm exec eas build:configure --platform android

# أو بناء محلي
pnpm add -D @react-native-community/cli-platform-android
```

### 3. بناء APK

#### الخيار 1: البناء المحلي (موصى به)

```bash
# بناء APK محلي
npx expo prebuild --clean
npx react-native build-android

# أو استخدام Gradle مباشرة
cd android
./gradlew assembleRelease
cd ..
```

#### الخيار 2: البناء عبر EAS (سحابي)

```bash
# تسجيل الدخول
pnpm exec eas login

# بناء APK
pnpm exec eas build --platform android --local
```

### 4. موقع ملف APK

بعد البناء الناجح، سيكون ملف APK في:

**البناء المحلي:**
```
android/app/build/outputs/apk/release/app-release.apk
```

**البناء عبر EAS:**
```
سيتم تحميل الملف تلقائياً أو يمكنك تحميله من لوحة التحكم
```

## التثبيت على الجهاز

### عبر ADB (Android Debug Bridge)

```bash
# تأكد من توصيل جهازك
adb devices

# تثبيت APK
adb install android/app/build/outputs/apk/release/app-release.apk
```

### نقل يدوي

1. انسخ ملف APK إلى جهازك
2. افتح مدير الملفات على الجهاز
3. انقر على ملف APK
4. اتبع التعليمات لتثبيت التطبيق

## استكشاف الأخطاء

### خطأ: "Could not find gradle"

```bash
cd android
./gradlew wrapper
cd ..
```

### خطأ: "SDK not found"

تأكد من تثبيت Android SDK وتعيين متغير البيئة:

```bash
export ANDROID_SDK_ROOT=/path/to/android/sdk
export ANDROID_HOME=/path/to/android/sdk
```

### خطأ: "Java version mismatch"

استخدم Java 11:

```bash
export JAVA_HOME=/usr/lib/jvm/java-11-openjdk
```

## معلومات البناء

- **إصدار التطبيق:** 1.0.0
- **الحد الأدنى لـ Android:** Android 8.0 (API 26)
- **الهدف:** Android 14 (API 34)
- **حجم APK:** ~50-80 MB (تقريبي)

## الخطوات التالية

بعد التثبيت بنجاح:

1. افتح تطبيق Kiro
2. اختر نموذج الذكاء الاصطناعي (محلي أو سحابي)
3. ابدأ المحادثة
4. استكشف الميزات الأخرى (Workflows, Search, Settings)

## الدعم

للمزيد من المعلومات:
- [Expo Documentation](https://docs.expo.dev)
- [React Native Documentation](https://reactnative.dev)
- [Android Build Documentation](https://developer.android.com/build)
