# دليل بناء APK لتطبيق Kiro

## المتطلبات الأساسية

قبل البدء، تأكد من تثبيت:
- Node.js 16+ و npm/yarn/pnpm
- Java Development Kit (JDK) 11+
- Android SDK (يمكن تثبيته عبر Android Studio)
- Expo CLI: `npm install -g expo-cli`

## الخطوات

### 1. تثبيت الاعتماديات

```bash
cd /home/ubuntu/manus-clone-mobile
pnpm install
```

### 2. بناء APK محلياً (الطريقة السريعة)

```bash
# بناء APK باستخدام Expo
npx expo prebuild --clean
npx eas build --platform android --local
```

### 3. بناء APK عبر Expo Cloud (الطريقة الموصى بها)

```bash
# تسجيل الدخول إلى Expo
npx expo login

# بناء APK
npx eas build --platform android

# تحميل APK
npx eas build:list
```

### 4. بناء APK يدوياً باستخدام Gradle

```bash
# إعداد المشروع
npx expo prebuild --clean

# الانتقال إلى مجلد Android
cd android

# بناء APK
./gradlew assembleRelease

# سيتم حفظ APK في:
# android/app/build/outputs/apk/release/app-release.apk
```

## خيارات البناء

### بناء Debug APK (للاختبار)

```bash
npx eas build --platform android --profile preview
```

### بناء Release APK (للإنتاج)

```bash
npx eas build --platform android --profile production
```

## التوقيع الرقمي

لتوقيع APK بشكل صحيح:

```bash
# إنشاء keystore (مرة واحدة فقط)
keytool -genkey -v -keystore kiro-release-key.keystore \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias kiro-key

# التوقيع اليدوي
jarsigner -verbose -sigalg SHA1withRSA -digestalg SHA1 \
  -keystore kiro-release-key.keystore \
  app-release-unsigned.apk kiro-key

# تحسين APK
zipalign -v 4 app-release-unsigned.apk app-release.apk
```

## اختبار APK

### على محاكي Android

```bash
# تثبيت APK على محاكي
adb install app-release.apk

# تشغيل التطبيق
adb shell am start -n com.kiro/.MainActivity
```

### على جهاز حقيقي

1. فعّل وضع المطور على الجهاز
2. اتصل بـ USB
3. شغّل: `adb install app-release.apk`

## استكشاف الأخطاء

### خطأ: "Java not found"
```bash
# تثبيت JDK
sudo apt-get install default-jdk
```

### خطأ: "Android SDK not found"
```bash
# تعيين متغير البيئة
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/tools:$ANDROID_HOME/platform-tools
```

### خطأ: "Gradle build failed"
```bash
# تنظيف المشروع
cd android && ./gradlew clean && cd ..
npx expo prebuild --clean
```

## حجم APK

- **Debug APK**: ~150-200 MB
- **Release APK**: ~80-120 MB

لتقليل الحجم:
```bash
# تفعيل ProGuard
# في android/app/build.gradle:
# minifyEnabled true
```

## توزيع APK

### تحميل على Google Play Store

1. إنشاء حساب Google Play Developer
2. إنشاء تطبيق جديد
3. تحميل APK الموقع
4. ملء التفاصيل والوصف
5. النشر

### توزيع مباشر

يمكنك مشاركة ملف APK مباشرة مع المستخدمين عبر:
- البريد الإلكتروني
- Google Drive
- Dropbox
- أي خادم ويب

## الملفات المهمة

- `app.config.ts` - إعدادات التطبيق
- `android/app/build.gradle` - إعدادات البناء
- `android/app/src/main/AndroidManifest.xml` - البيان
- `eas.json` - إعدادات Expo Build Service

## الدعم

للمزيد من المعلومات:
- [Expo Documentation](https://docs.expo.dev)
- [React Native Documentation](https://reactnative.dev)
- [Android Developer Guide](https://developer.android.com)

---

**ملاحظة:** تأكد من أن جميع الأذونات مُعرّفة في `AndroidManifest.xml` قبل البناء.
