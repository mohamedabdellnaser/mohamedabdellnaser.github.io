#!/usr/bin/env python3
"""Generates the static site pages (Arabic + English) from one content table.

Run from the repository root:  python3 _build/build_site.py
Outputs: index.html, en.html, apps.html, apps-en.html
Shared files edited by hand: assets/site.css, assets/site.js, assets/videos.js
"""
from html import escape as e
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = 'https://mohamedabdellnaser.github.io/'

EMAIL = 'mohamedabdellnaser1@gmail.com'

SOCIAL = [
    ('Facebook', 'Mohamed Abdellnaser', 'https://www.facebook.com/share/1E3auKEgrn/'),
    ('Instagram', '@mohamed_abdellnaser1', 'https://www.instagram.com/mohamed_abdellnaser1?srtk=eDd3OGl6NmFmMDZ3'),
    ('LinkedIn', 'mohamed-abdellnaser', 'https://www.linkedin.com/in/mohamed-abdellnaser'),
    ('GitHub', 'mohamedabdellnaser', 'https://github.com/mohamedabdellnaser'),
]

T = {
    'ar': dict(
        lang='ar', dir='rtl', home='./', apps='apps.html', other='en.html', other_apps='apps-en.html', other_label='English',
        title='Mohamed Abdellnaser | دعم عملاء Dynamics 365 وإعلانات بالذكاء الاصطناعي',
        desc='محمد عبدالناصر من الأقصر: قائد فريق دعم العملاء لأنظمة Microsoft Dynamics 365، وصانع إعلانات فيديو بالذكاء الاصطناعي.',
        nav=[('#about', 'عنّي'), ('#videos', 'الإعلانات'), ('#apps', 'تطبيقاتي'), ('#experience', 'الخبرات'), ('#contact', 'تواصل')],
        skip='تخطَّ إلى المحتوى', theme='تبديل المظهر',
        eyebrow='الأقصر، مصر',
        roles=['قائد فريق دعم العملاء · Microsoft Dynamics 365', 'إعلانات فيديو بالذكاء الاصطناعي'],
        lead='أقود فريق دعم العملاء في NCS، وأصنع إعلانات فيديو وصوراً ومواقع بأدوات الذكاء الاصطناعي.',
        cta_cv='تحميل السيرة الذاتية', cta_contact='تواصل معي', cta_ads='شاهد الإعلانات',
        portrait_alt='محمد عبدالناصر بقميص أبيض',
        banner_alt='مكتب عمل عند الغروب: شاشة مونتاج فيديو، لوحة بيانات، وهاتف، وخلفها معابد الأقصر والنيل',
        banner_cap='صورة مولّدة بالذكاء الاصطناعي.',
        work_h='ما أعمل عليه',
        work=[('support', 'دعم Microsoft Dynamics 365', 'أقود فريق دعم العملاء في NCS لنظامي Finance & Operations وSupply Chain Management.'),
              ('film', 'إعلانات فيديو بالذكاء الاصطناعي', 'أصنع الإعلان من الفكرة إلى المونتاج بأدوات الذكاء الاصطناعي.'),
              ('apps', 'تطبيقات ومواقع', 'أصمّم وأطوّر تطبيقات ومواقع، منها تطبيق التقويم الإسلامي.')],
        about_h='عنّي',
        about=['أنا محمد عبدالناصر من محافظة الأقصر. أقود فريق دعم العملاء في شركة NCS لنظامي Microsoft Dynamics 365 Finance & Operations وSupply Chain Management.',
               'أهتم بالتكنولوجيا والذكاء الاصطناعي، وأستخدمه في صناعة الصور والفيديو وتصميم المواقع. وللتطوع مكانة مهمة في حياتي: أحب جمع الناس حول هدف نافع وتنسيق الجهود وتحمّل المسؤولية داخل الفريق.'],
        skills_h='مجالات عملي',
        skills=['Microsoft Dynamics 365', 'دعم العملاء', 'قيادة الفريق', 'إدارة الحسابات والصلاحيات', 'أدوات الذكاء الاصطناعي', 'حلّ المشكلات', 'Microsoft Office'],
        ads_h='إعلانات بالذكاء الاصطناعي', ads_sub='إعلانات فيديو أصنعها كاملةً بأدوات الذكاء الاصطناعي: الفكرة، المشاهد، والمونتاج.',
        ads_empty_h='الأعمال تُضاف قريباً', ads_empty_p='أجهّز مجموعة من إعلانات الفيديو لعرضها هنا.', ads_cta='اطلب إعلاناً لمنتجك',
        apps_h='تطبيقاتي', apps_sub='تطبيقات صمّمتها وطوّرتها، متاحة مجاناً.',
        app_name='التقويم الإسلامي', app_tag='أندرويد وويب · مجاني',
        app_desc='تقويم هجري مع مواقيت الصلاة والأذكار والقرآن الكريم ووضع رمضان، بالعربية والإنجليزية وبدون إعلانات.',
        app_dl='تحميل للأندرويد', app_more='تفاصيل التطبيق', app_web='iPhone والويب',
        exp_h='الخبرات العملية',
        exp=[('أغسطس 2025 – حتى الآن', 'قائد فريق دعم العملاء', 'NCS · Next Consulting Solutions',
              'أقود دعم العملاء لنظامي Microsoft Dynamics 365 Finance & Operations وSupply Chain Management: استقبال استفسارات العملاء، وتسجيل طلبات الدعم ومتابعتها حتى حلّها، والتنسيق مع الفرق الداخلية.'),
             ('يناير – مايو 2025', 'دعم تقني', 'جامعة الأقصر', 'قدّمت الدعم التقني اليومي للمستخدمين، وساعدت في حلّ المشكلات التقنية.')],
        edu_h='التعليم والشهادات',
        edu=('Institute of Management and Information Systems', 'جامعة الأزهر'),
        certs=[('Microsoft', 'مهارات الأعمال والمهارات الشخصية'),
               ('Al Mentor', 'أساليب خدمة العملاء الفعّالة، إدارة حلّ المشكلات، مهارات إدارة النزاعات، آداب الأعمال ولغة الجسد، التواصل باللغة الإنجليزية'),
               ('UNICEF', 'شهادة معتمدة في تغيّر المناخ'),
               ('الهلال الأحمر المصري', 'دورة الإسعافات الأولية'),
               ('المعهد القومي للتنمية المستدامة', 'برنامج «كن سفيرًا» التدريبي'),
               ('الأكاديمية العسكرية للدراسات العليا والاستراتيجية', 'الوعي المجتمعي وأثره على الأمن القومي المصري')],
        vol_h='التطوع',
        vol_p='شاركت في فعاليات وطنية ودولية ومبادرات شبابية وبرامج توعية مجتمعية.',
        vol=[('مدرب معتمد', 'المعهد القومي للتنمية المستدامة', ''), ('متطوع', 'الهلال الأحمر المصري', ''), ('منسّق قائد', 'YLY', '2022'),
             ('عضو فريق التنظيم', 'منتدى شباب العالم', '2022'), ('متطوع', 'مؤتمر COP27 مصر', '2022'), ('منسّق إداري', 'Noah Luxor Theater', '2022'),
             ('ميسّر', 'مبادرة Dawy', '2022'), ('مشارك', 'قمة الشباب الخامسة، الغردقة', '')],
        contact_h='تواصل معي', contact_p='لإعلان فيديو أو فكرة تقنية، راسلني بالبريد أو على أي من الحسابات التالية.',
        email='البريد الإلكتروني', open='فتح', foot='Mohamed Abdellnaser · الأقصر، مصر', top='أعلى الصفحة',
        # apps page
        a_title='تطبيقاتي | Mohamed Abdellnaser', a_desc='حمّل تطبيق التقويم الإسلامي للأندرويد مجاناً أو افتحه من المتصفح.',
        a_h1='تطبيقاتي', a_intro='تطبيقات صمّمتها وطوّرتها، متاحة للتحميل مجاناً.', a_back='الرئيسية',
        a_chips=['التقويم الهجري والميلادي', 'مواقيت الصلاة والتنبيهات', 'المناسبات الإسلامية', 'الأذكار والسبحة', 'القرآن الكريم', 'وضع رمضان', 'حاسبة الزكاة', 'يعمل بدون إنترنت'],
        a_dl='تحميل للأندرويد (APK)', a_web='فتح نسخة الويب', a_meta=['الإصدار 1.4', '4.6 ميجابايت', 'أندرويد 6 فما فوق', 'مجاني'],
        a_i1='التثبيت على أندرويد',
        a_steps=['اضغط «تحميل للأندرويد» وافتح الملف بعد اكتمال التحميل.', 'اسمح بالتثبيت من هذا المصدر عندما يطلب الهاتف ذلك.', 'إذا ظهر تنبيه Play Protect اختر «تثبيت على أي حال».', 'افتح التطبيق ووافق على الإشعارات والموقع لتصلك تنبيهات الصلاة.'],
        a_iphone='للـ iPhone', a_i2='التثبيت على iPhone',
        a_ios=['اضغط «للـ iPhone» لفتح التطبيق في متصفح Safari.', 'اضغط زر المشاركة (المربع والسهم) أسفل الشاشة.', 'اختر «إضافة إلى الشاشة الرئيسية» ثم «إضافة».', 'افتح التطبيق من أيقونته على الشاشة الرئيسية.'],
        a_note='التطبيق غير منشور على Google Play، لذلك يطلب الهاتف إذناً بالتثبيت من خارج المتجر. التواريخ الهجرية ومواقيت الصلاة محسوبة فلكياً وقد تختلف قليلاً عن التقويم الرسمي في بلدك. على iPhone تظهر التنبيهات والتطبيق مفتوح فقط. نسخة الويب تعمل أيضاً على الحاسوب من أي متصفح. بياناتك تبقى على جهازك فقط.',
        a_alt=['الرئيسية', 'التقويم', 'مواقيت الصلاة', 'القرآن الكريم'], a_shots='لقطات من التطبيق',
    ),
    'en': dict(
        lang='en', dir='ltr', home='en.html', apps='apps-en.html', other='./', other_apps='apps.html', other_label='العربية',
        title='Mohamed Abdellnaser | Dynamics 365 Support Lead and AI Video Ads',
        desc='Mohamed Abdellnaser from Luxor: customer support team lead for Microsoft Dynamics 365 and maker of AI video ads.',
        nav=[('#about', 'About'), ('#videos', 'AI Ads'), ('#apps', 'Apps'), ('#experience', 'Experience'), ('#contact', 'Contact')],
        skip='Skip to content', theme='Toggle theme',
        eyebrow='Luxor, Egypt',
        roles=['Customer Support Team Lead · Microsoft Dynamics 365', 'AI video ads'],
        lead='I lead the customer support team at NCS, and I make video ads, images and websites with AI tools.',
        cta_cv='Download CV', cta_contact='Get in touch', cta_ads='Watch the ads',
        portrait_alt='Mohamed Abdellnaser in a white shirt',
        banner_alt='A desk at dusk: a video editing screen, a dashboard and a phone, with Luxor’s temples and the Nile behind',
        banner_cap='AI-generated image.',
        work_h='What I work on',
        work=[('support', 'Microsoft Dynamics 365 support', 'I lead the customer support team at NCS for Finance & Operations and Supply Chain Management.'),
              ('film', 'AI video ads', 'I make the ad from concept to final edit with AI tools.'),
              ('apps', 'Apps and websites', 'I design and build apps and websites, including the Islamic Calendar app.')],
        about_h='About',
        about=['I am Mohamed Abdellnaser, from Luxor Governorate. I lead a customer support team at NCS for Microsoft Dynamics 365 Finance & Operations and Supply Chain Management.',
               'I am interested in technology and artificial intelligence, and I use it to create images and videos and to design websites. Volunteering matters to me: I enjoy bringing people together around a useful goal, coordinating efforts and taking responsibility within a team.'],
        skills_h='What I work with',
        skills=['Microsoft Dynamics 365', 'Customer Support', 'Team Leadership', 'Accounts & Permissions', 'AI Tools', 'Problem Solving', 'Microsoft Office'],
        ads_h='AI video ads', ads_sub='Video ads I make end to end with AI tools: concept, scenes and editing.',
        ads_empty_h='Work coming soon', ads_empty_p='I am preparing a set of video ads to show here.', ads_cta='Request an ad for your product',
        apps_h='Apps', apps_sub='Apps I designed and built, free to use.',
        app_name='Islamic Calendar', app_tag='Android and web · Free',
        app_desc='A Hijri calendar with prayer times, adhkar, the Qur’an and a Ramadan mode, in Arabic and English and with no ads.',
        app_dl='Download for Android', app_more='App details', app_web='iPhone and web',
        exp_h='Experience',
        exp=[('Aug 2025 – Present', 'Customer Support Team Lead', 'NCS · Next Consulting Solutions',
              'Leading customer support for Microsoft Dynamics 365 Finance & Operations and Supply Chain Management: handling client inquiries, logging and tracking support tickets through to resolution, and coordinating with internal teams.'),
             ('Jan – May 2025', 'IT Support', 'Luxor University', 'Provided day-to-day IT support, assisting users and resolving technical issues.')],
        edu_h='Education & certifications',
        edu=('Institute of Management and Information Systems', 'Al-Azhar University'),
        certs=[('Microsoft', 'Business and Soft Skills'),
               ('Al Mentor', 'Effective Customer Service Methods, Problem Solving Management, Conflict Management Skills, Business Etiquette & Body Language, Communication in English'),
               ('UNICEF', 'Accredited Certificate in Climate Change'),
               ('Egyptian Red Crescent', 'First Aid Course'),
               ('National Institute for Sustainable Development', '‘Be an Ambassador’ training programme'),
               ('Military Academy for Postgraduate and Strategic Studies', 'Community Awareness and Its Impact on Egyptian National Security')],
        vol_h='Volunteering',
        vol_p='I have taken part in national and international events, youth initiatives and community awareness programmes.',
        vol=[('Certified Trainer', 'National Institute for Sustainable Development', ''), ('Volunteer', 'Egyptian Red Crescent', ''), ('Leader Coordinator', 'YLY', '2022'),
             ('Organizing Team Member', 'World Youth Forum', '2022'), ('Volunteer', 'COP27 Egypt', '2022'), ('Managerial Coordinator', 'Noah Luxor Theater', '2022'),
             ('Facilitator', 'Dawy Initiative', '2022'), ('Participant', '5th Youth Summit, Hurghada', '')],
        contact_h='Get in touch', contact_p='For a video ad or a technology idea, email me or message me on any of these accounts.',
        email='Email', open='Open', foot='Mohamed Abdellnaser · Luxor, Egypt', top='Back to top',
        a_title='My Apps | Mohamed Abdellnaser', a_desc='Download the Islamic Calendar app for Android for free, or open it in your browser.',
        a_h1='My Apps', a_intro='Apps I designed and built, free to download.', a_back='Home',
        a_chips=['Hijri and Gregorian calendar', 'Prayer times and alerts', 'Islamic occasions', 'Adhkar and tasbih', 'The Qur’an', 'Ramadan mode', 'Zakat calculator', 'Works offline'],
        a_dl='Download for Android (APK)', a_web='Open the web version', a_meta=['Version 1.4', '4.6 MB', 'Android 6 and later', 'Free'],
        a_i1='Install on Android',
        a_steps=['Tap “Download for Android” and open the file once it finishes.', 'Allow installing from this source when your phone asks.', 'If Play Protect shows a warning, choose “Install anyway”.', 'Open the app and allow notifications and location to receive prayer alerts.'],
        a_iphone='For iPhone', a_i2='Install on iPhone',
        a_ios=['Tap “For iPhone” to open the app in Safari.', 'Tap the Share button (the square with an arrow) at the bottom.', 'Choose “Add to Home Screen”, then “Add”.', 'Open the app from its icon on your Home Screen.'],
        a_note='The app is not on Google Play, so your phone asks for permission to install from outside the store. Hijri dates and prayer times are calculated and may differ slightly from your country’s official calendar. On iPhone, reminders appear only while the app is open. The web version also works on a computer in any browser. Your data stays on your device.',
        a_alt=['Home', 'Calendar', 'Prayer times', 'The Qur’an'], a_shots='App screenshots',
    ),
}

ICON = {
    'download': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 19.500h14"/></svg>',
    'arrow': '<svg viewBox="0 0 24 24" aria-hidden="true" class="arrow"><path d="M7 17 17 7M9 7h8v8"/></svg>',
    'play': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l10.500-6.500z"/></svg>',
    'theme': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z"/></svg>',
    'support': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13v-1a7 7 0 0 1 14 0v1"/><rect x="3.5" y="13" width="4" height="6" rx="1.5"/><rect x="16.5" y="13" width="4" height="6" rx="1.5"/><path d="M18.500 19c0 1.500-1.500 2.500-4 2.500h-1.500"/></svg>',
    'film': '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M10 9.500v5l4.500-2.500z"/><path d="M7 5v14M17 5v14"/></svg>',
    'phone': '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/></svg>',
    'apps': '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/></svg>',
}
APP_ICON = '<svg class="app-icon" viewBox="0 0 512 512" role="img" aria-label="Islamic Calendar"><rect width="512" height="512" fill="#0E4636"/><path d="M330 356a124 124 0 1 1-52-236 100 100 0 0 0 52 236z" fill="#E3C57C"/><path d="M352 170l12 28 30 3-23 20 7 30-26-16-26 16 7-30-23-20 30-3z" fill="#F7F1DF"/></svg>'


def head(t, title, desc, page):
    alt = {'index': ('./', 'en.html'), 'apps': ('apps.html', 'apps-en.html')}[page]
    return f'''<!doctype html>
<html lang="{t['lang']}" dir="{t['dir']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="color-scheme" content="dark light">
<link rel="alternate" hreflang="ar" href="{SITE}{alt[0].replace('./', '')}">
<link rel="alternate" hreflang="en" href="{SITE}{alt[1]}">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="{SITE}assets/workspace.jpg">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@300;400;500;600;700&display=swap">
<link rel="stylesheet" href="assets/site.css?v=6">
<script>try{{var m=localStorage.getItem('theme');if(m)document.documentElement.dataset.theme=m}}catch(e){{}}</script>
</head>
<body>
<a class="skip" href="#main">{e(t['skip'])}</a>
'''


def header(t, page):
    pre = '' if page == 'index' else t['home']
    links = ''.join(
        f'<a href="{t["apps"] if (h == "#apps" and page == "apps") else pre + h}"{" aria-current=\"page\"" if (h == "#apps" and page == "apps") else ""}>{e(l)}</a>'
        for h, l in t['nav'])
    other = t['other'] if page == 'index' else t['other_apps']
    return f'''<header class="site-head">
  <div class="wrap head-row">
    <a class="brand" href="{t['home']}"><span class="mark" aria-hidden="true">MA</span><span>Mohamed Abdellnaser</span></a>
    <nav class="nav" aria-label="{'أقسام الموقع' if t['lang'] == 'ar' else 'Site sections'}">{links}</nav>
    <div class="head-tools">
      <a class="lang" href="{other}" lang="{'en' if t['lang'] == 'ar' else 'ar'}">{e(t['other_label'])}</a>
      <button class="icon-btn" type="button" id="theme" aria-label="{e(t['theme'])}">{ICON['theme']}</button>
    </div>
  </div>
</header>
'''


def footer(t):
    return f'''<footer class="site-foot"><div class="wrap foot-row"><span>{e(t['foot'])}</span><a href="#top">{e(t['top'])}</a></div></footer>
<script src="assets/videos.js?v=6"></script>
<script src="assets/site.js?v=6"></script>
</body>
</html>
'''


def index(t):
    li = lambda xs: ''.join(f'<li>{e(x)}</li>' for x in xs)
    exp = ''.join(f'''<li class="tl-item"><span class="tl-date">{e(d)}</span><div><h3>{e(r)}</h3><p class="tl-org">{e(o)}</p><p>{e(p)}</p></div></li>''' for d, r, o, p in t['exp'])
    certs = ''.join(f'<li><b>{e(a)}</b><span>{e(b)}</span></li>' for a, b in t['certs'])
    vol = ''.join(f'<li><b>{e(a)}</b><span>{e(b)}{" · " + y if y else ""}</span></li>' for a, b, y in t['vol'])
    mail = f'<a class="social mail" href="mailto:{EMAIL}"><span><b>{e(t["email"])}</b><bdi>{EMAIL}</bdi></span>{ICON["arrow"]}</a>'
    work = ''.join(f'<article class="work-card"><span class="work-icon">{ICON[i]}</span><h2>{e(h)}</h2><p>{e(p)}</p></article>' for i, h, p in t['work'])
    social = mail + ''.join(f'<a class="social" href="{e(u)}" target="_blank" rel="noopener"><span><b>{e(n)}</b><bdi>{e(d)}</bdi></span>{ICON["arrow"]}</a>' for n, d, u in SOCIAL)
    return head(t, t['title'], t['desc'], 'index') + header(t, 'index') + f'''<main id="main">
<section class="hero wrap" id="top">
  <div class="hero-copy">
    <p class="eyebrow">{e(t['eyebrow'])}</p>
    <h1>Mohamed Abdellnaser</h1>
    <ul class="roles">{li(t['roles'])}</ul>
    <p class="lead">{e(t['lead'])}</p>
    <div class="actions">
      <a class="btn" href="#videos">{ICON['play']}{e(t['cta_ads'])}</a>
      <a class="btn ghost" href="CV_Mohamed_Abdellnaser.pdf" download>{ICON['download']}{e(t['cta_cv'])}</a>
    </div>
  </div>
  <img class="portrait" src="assets/mohamed.jpg" width="560" height="747" alt="{e(t['portrait_alt'])}">
</section>

<figure class="wrap band">
  <img src="assets/workspace.webp" width="1376" height="768" alt="{e(t['banner_alt'])}">
</figure>

<section class="wrap work" aria-label="{e(t['work_h'])}">
  {work}
</section>

<section class="wrap section" id="about">
  <h2>{e(t['about_h'])}</h2>
  <div class="about">
    <div class="prose">{''.join(f'<p>{e(p)}</p>' for p in t['about'])}</div>
    <div><h3 class="label">{e(t['skills_h'])}</h3><ul class="chips">{li(t['skills'])}</ul></div>
  </div>
</section>

<section class="wrap section" id="videos">
  <div class="section-head"><div><h2>{e(t['ads_h'])}</h2><p class="sub">{e(t['ads_sub'])}</p></div>
    <a class="btn ghost sm" href="#contact">{e(t['ads_cta'])}</a></div>
  <div class="reels" id="reels" data-lang="{t['lang']}">
    <div class="empty"><span class="empty-icon">{ICON['play']}</span><h3>{e(t['ads_empty_h'])}</h3><p>{e(t['ads_empty_p'])}</p></div>
  </div>
</section>

<section class="wrap section" id="apps">
  <div class="section-head"><div><h2>{e(t['apps_h'])}</h2><p class="sub">{e(t['apps_sub'])}</p></div></div>
  <article class="app-card">
    {APP_ICON}
    <div class="app-body"><h3>{e(t['app_name'])}</h3><p class="app-tag">{e(t['app_tag'])}</p><p>{e(t['app_desc'])}</p>
      <div class="actions"><a class="btn sm" href="islamic-calendar/islamic-calendar.apk" download="islamic-calendar.apk">{ICON['download']}{e(t['app_dl'])}</a>
      <a class="btn ghost sm" href="islamic-calendar/">{e(t['app_web'])}</a><a class="text-link" href="{t['apps']}">{e(t['app_more'])}</a></div></div>
    <img class="app-shot" src="islamic-calendar/shots/home.jpg" width="360" height="720" alt="" loading="lazy">
  </article>
</section>

<section class="wrap section" id="experience">
  <h2>{e(t['exp_h'])}</h2>
  <ol class="timeline">{exp}</ol>
</section>

<section class="wrap section two" id="education">
  <div><h2>{e(t['edu_h'])}</h2>
    <p class="edu"><b>{e(t['edu'][0])}</b><span>{e(t['edu'][1])}</span></p>
    <ul class="rows">{certs}</ul></div>
  <div><h2>{e(t['vol_h'])}</h2>
    <p class="sub">{e(t['vol_p'])}</p>
    <ul class="rows">{vol}</ul></div>
</section>

<section class="wrap section" id="contact">
  <h2>{e(t['contact_h'])}</h2>
  <p class="sub">{e(t['contact_p'])}</p>
  <div class="socials">{social}</div>
</section>
</main>
''' + footer(t)


def apps(t):
    li = lambda xs: ''.join(f'<li>{e(x)}</li>' for x in xs)
    shots = ''.join(f'<img src="islamic-calendar/shots/{n}.jpg" width="360" height="720" alt="{e(a)}" loading="lazy">' for n, a in zip(['home', 'calendar', 'prayer', 'quran'], t['a_alt']))
    redirect = '<script>if(location.hash==="#en")location.replace("apps-en.html")</script>\n' if t['lang'] == 'ar' else ''
    return head(t, t['a_title'], t['a_desc'], 'apps') + redirect + header(t, 'apps') + f'''<main id="main">
<section class="wrap section first" id="top">
  <h1 class="page-title">{e(t['a_h1'])}</h1>
  <p class="sub">{e(t['a_intro'])}</p>
  <article class="app-page">
    <div>
      <div class="app-head">{APP_ICON}<div><h2>{e(t['app_name'])}</h2><p class="app-tag">{e(t['app_tag'])}</p></div></div>
      <p class="lead">{e(t['app_desc'])}</p>
      <ul class="chips">{li(t['a_chips'])}</ul>
      <div class="actions"><a class="btn" href="islamic-calendar/islamic-calendar.apk" download="islamic-calendar.apk">{ICON['download']}{e(t['a_dl'])}</a>
        <a class="btn" href="islamic-calendar/">{ICON['phone']}{e(t['a_iphone'])}</a>
        <a class="btn ghost" href="islamic-calendar/">{e(t['a_web'])}</a></div>
      <ul class="meta">{li(t['a_meta'])}</ul>
    </div>
    <div class="shots" tabindex="0" aria-label="{e(t['a_shots'])}">{shots}</div>
    <div class="howto"><div><h3>{e(t['a_i1'])}</h3><ol>{li(t['a_steps'])}</ol></div><div id="iphone"><h3>{e(t['a_i2'])}</h3><ol>{li(t['a_ios'])}</ol></div></div>
    <p class="note">{e(t['a_note'])}</p>
  </article>
</section>
</main>
''' + footer(t)


if __name__ == '__main__':
    (ROOT / 'index.html').write_text(index(T['ar']), encoding='utf8')
    (ROOT / 'en.html').write_text(index(T['en']), encoding='utf8')
    (ROOT / 'apps.html').write_text(apps(T['ar']), encoding='utf8')
    (ROOT / 'apps-en.html').write_text(apps(T['en']), encoding='utf8')
    print('built 4 pages')
