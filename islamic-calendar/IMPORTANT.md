# التقويم الإسلامي — المعلومات المهمة

## الروابط
- صفحة التحميل (تطبيقاتي): https://mohamedabdellnaser.github.io/apps.html
- التطبيق على الويب: https://mohamedabdellnaser.github.io/islamic-calendar/
- تحميل APK للأندرويد: https://mohamedabdellnaser.github.io/islamic-calendar/islamic-calendar.apk
- الكود على GitHub: https://github.com/mohamedabdellnaser/mohamedabdellnaser.github.io/tree/main/islamic-calendar
- مشروع Android: https://github.com/mohamedabdellnaser/mohamedabdellnaser.github.io/tree/main/islamic-calendar/mobile
- نسخة المعاينة داخل Claude: https://claude.ai/artifact/Ck4z7gkgkf71NtXQL5ZRez

## بيانات التطبيق
- الاسم: التقويم الإسلامي
- معرّف الحزمة: `com.mohamedabdelnasser.islamiccalendar`
- الإصدار: 1.3 (versionCode 4) — Android 6 فما فوق — 4.6 ميجا
- بصمة شهادة التوقيع SHA-256: `0d30b73b4862e524055b0fd1c3c95fffc8c776fc23cf11786364cb66f8c36432`

## التثبيت على الموبايل
1. نزّل ملف APK من الرابط وافتحه.
2. اسمح بالتثبيت من مصدر غير معروف.
3. لو ظهر تحذير Play Protect اختر «تثبيت على أي حال».
4. وافق على الإشعارات، وعلى الموقع عند الضغط على «استخدام موقعي الحالي».
5. لو التنبيهات اتأخرت: استثنِ التطبيق من توفير البطارية، وافتحه مرة كل كام يوم لتجديد جدولة التنبيهات (تُجدوَل 7 أيام قدّام).

## مفتاح التوقيع (مهم جداً)
أي تحديث للتطبيق لازم يتوقّع بنفس المفتاح، وإلا الموبايل هيرفض يثبّته فوق النسخة القديمة.
المفتاح سرّي وغير مرفوع على GitHub. الملفان المطلوب حفظهما في مكان آمن:
- `islamic-calendar.jks`
- `keystore.properties` (فيه كلمة السر)

## إعادة بناء الـ APK
المتطلبات: Node 18+، JDK 21، Android SDK (platform 35 و build-tools 35). من داخل `islamic-calendar/mobile`:

    npm install
    npm run sync
    cd android && ./gradlew assembleRelease

مع وضع ملفي التوقيع في `mobile/signing`. التفاصيل في `mobile/README.md`.

## تعديل نسخة الويب
أي تعديل يُرفع على الفرع `main` داخل مجلد `islamic-calendar` يظهر على الموقع خلال دقيقة تقريباً.

## ملاحظات
- الـ APK بُني ووُقّع بنجاح لكنه لم يُجرَّب على هاتف حقيقي قبل الإرسال.
- التواريخ الهجرية حسابية (أم القرى) وقد تختلف يوماً حسب رؤية الهلال؛ في الإعدادات تعديل يدوي.
- مواقيت الصلاة حسابية وقد تختلف دقائق عن التقويم الرسمي.
- أرقام الأحاديث تحتاج مراجعة قبل النشر العام.
- بيانات المستخدم محفوظة على الجهاز فقط، والنسخ الاحتياطي من الإعدادات.

تصميم وتطوير: محمد عبدالناصر
