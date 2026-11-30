# تطبيق Android (Capacitor)

يغلّف نفس تطبيق الويب الموجود في المجلد الأعلى ويضيف إشعارات النظام.

## البناء

المتطلبات: Node 18+، JDK 21، Android SDK (platform 35، build-tools 35).

    npm install
    npm run sync                      # ينسخ ملفات الويب ويحدّث مشروع Android
    cd android && ./gradlew assembleRelease

الناتج: `android/app/build/outputs/apk/release/app-release.apk`

## التوقيع

ضع ملف المفتاح في `signing/islamic-calendar.jks` وملف `signing/keystore.properties`:

    storeFile=../../signing/islamic-calendar.jks
    storePassword=...
    keyAlias=islamic-calendar
    keyPassword=...

مجلد `signing/` مستثنى من git عمداً — لا ترفع المفتاح إلى مستودع عام. أي تحديث يجب أن يوقَّع بنفس المفتاح وإلا رفض الهاتف تثبيته فوق النسخة القديمة.
