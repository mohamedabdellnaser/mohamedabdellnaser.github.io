/* Countries and cities (name ar | name en | country | lat | lng | IANA time zone) */
(function (IC) {
  'use strict';
  IC.COUNTRIES = {
    SA: ['السعودية', 'Saudi Arabia'], AE: ['الإمارات', 'United Arab Emirates'], KW: ['الكويت', 'Kuwait'], QA: ['قطر', 'Qatar'],
    BH: ['البحرين', 'Bahrain'], OM: ['عُمان', 'Oman'], YE: ['اليمن', 'Yemen'], IQ: ['العراق', 'Iraq'], JO: ['الأردن', 'Jordan'],
    PS: ['فلسطين', 'Palestine'], SY: ['سوريا', 'Syria'], LB: ['لبنان', 'Lebanon'], EG: ['مصر', 'Egypt'], SD: ['السودان', 'Sudan'],
    LY: ['ليبيا', 'Libya'], TN: ['تونس', 'Tunisia'], DZ: ['الجزائر', 'Algeria'], MA: ['المغرب', 'Morocco'], MR: ['موريتانيا', 'Mauritania'],
    SO: ['الصومال', 'Somalia'], DJ: ['جيبوتي', 'Djibouti'], TR: ['تركيا', 'Türkiye'], IR: ['إيران', 'Iran'], AF: ['أفغانستان', 'Afghanistan'],
    PK: ['باكستان', 'Pakistan'], IN: ['الهند', 'India'], BD: ['بنغلاديش', 'Bangladesh'], ID: ['إندونيسيا', 'Indonesia'], MY: ['ماليزيا', 'Malaysia'],
    SG: ['سنغافورة', 'Singapore'], BN: ['بروناي', 'Brunei'], UZ: ['أوزبكستان', 'Uzbekistan'], KZ: ['كازاخستان', 'Kazakhstan'], AZ: ['أذربيجان', 'Azerbaijan'],
    NG: ['نيجيريا', 'Nigeria'], SN: ['السنغال', 'Senegal'], ML: ['مالي', 'Mali'], ET: ['إثيوبيا', 'Ethiopia'], KE: ['كينيا', 'Kenya'],
    TZ: ['تنزانيا', 'Tanzania'], ZA: ['جنوب أفريقيا', 'South Africa'], GB: ['المملكة المتحدة', 'United Kingdom'], FR: ['فرنسا', 'France'],
    DE: ['ألمانيا', 'Germany'], NL: ['هولندا', 'Netherlands'], BE: ['بلجيكا', 'Belgium'], SE: ['السويد', 'Sweden'], NO: ['النرويج', 'Norway'],
    ES: ['إسبانيا', 'Spain'], IT: ['إيطاليا', 'Italy'], AT: ['النمسا', 'Austria'], CH: ['سويسرا', 'Switzerland'], BA: ['البوسنة والهرسك', 'Bosnia and Herzegovina'],
    RU: ['روسيا', 'Russia'], US: ['الولايات المتحدة', 'United States'], CA: ['كندا', 'Canada'], BR: ['البرازيل', 'Brazil'],
    AU: ['أستراليا', 'Australia'], NZ: ['نيوزيلندا', 'New Zealand'], CN: ['الصين', 'China'], JP: ['اليابان', 'Japan'], KR: ['كوريا الجنوبية', 'South Korea'],
    MV: ['المالديف', 'Maldives'], LK: ['سريلانكا', 'Sri Lanka']
  };
  /* Countries that usually confirm the month by local sighting one day after the Umm al-Qura date (approximate) */
  IC.HIJRI_COUNTRY_OFFSET = { MA: -1, PK: -1, IN: -1, BD: -1, LK: -1, ZA: -1 };

  const RAW = `مكة المكرمة|Makkah|SA|21.4225|39.8262|Asia/Riyadh
المدينة المنورة|Madinah|SA|24.4672|39.6111|Asia/Riyadh
الرياض|Riyadh|SA|24.7136|46.6753|Asia/Riyadh
جدة|Jeddah|SA|21.5433|39.1728|Asia/Riyadh
الدمام|Dammam|SA|26.4207|50.0888|Asia/Riyadh
الطائف|Taif|SA|21.2703|40.4158|Asia/Riyadh
تبوك|Tabuk|SA|28.3838|36.5550|Asia/Riyadh
أبها|Abha|SA|18.2164|42.5053|Asia/Riyadh
بريدة|Buraydah|SA|26.3260|43.9750|Asia/Riyadh
حائل|Hail|SA|27.5114|41.7208|Asia/Riyadh
جازان|Jazan|SA|16.8892|42.5511|Asia/Riyadh
نجران|Najran|SA|17.4933|44.1277|Asia/Riyadh
أبوظبي|Abu Dhabi|AE|24.4539|54.3773|Asia/Dubai
دبي|Dubai|AE|25.2048|55.2708|Asia/Dubai
الشارقة|Sharjah|AE|25.3463|55.4209|Asia/Dubai
العين|Al Ain|AE|24.2075|55.7447|Asia/Dubai
الكويت|Kuwait City|KW|29.3759|47.9774|Asia/Kuwait
الدوحة|Doha|QA|25.2854|51.5310|Asia/Qatar
المنامة|Manama|BH|26.2285|50.5860|Asia/Bahrain
مسقط|Muscat|OM|23.5880|58.3829|Asia/Muscat
صلالة|Salalah|OM|17.0151|54.0924|Asia/Muscat
صنعاء|Sana'a|YE|15.3694|44.1910|Asia/Aden
عدن|Aden|YE|12.7855|45.0187|Asia/Aden
بغداد|Baghdad|IQ|33.3152|44.3661|Asia/Baghdad
البصرة|Basra|IQ|30.5085|47.7804|Asia/Baghdad
الموصل|Mosul|IQ|36.3450|43.1450|Asia/Baghdad
أربيل|Erbil|IQ|36.1911|44.0092|Asia/Baghdad
عمّان|Amman|JO|31.9539|35.9106|Asia/Amman
إربد|Irbid|JO|32.5556|35.8500|Asia/Amman
القدس|Jerusalem (Al-Quds)|PS|31.7767|35.2345|Asia/Hebron
غزة|Gaza|PS|31.5017|34.4668|Asia/Gaza
رام الله|Ramallah|PS|31.9038|35.2034|Asia/Hebron
دمشق|Damascus|SY|33.5138|36.2765|Asia/Damascus
حلب|Aleppo|SY|36.2021|37.1343|Asia/Damascus
بيروت|Beirut|LB|33.8938|35.5018|Asia/Beirut
طرابلس (لبنان)|Tripoli (Lebanon)|LB|34.4367|35.8497|Asia/Beirut
القاهرة|Cairo|EG|30.0444|31.2357|Africa/Cairo
الجيزة|Giza|EG|30.0131|31.2089|Africa/Cairo
الإسكندرية|Alexandria|EG|31.2001|29.9187|Africa/Cairo
الأقصر|Luxor|EG|25.6872|32.6396|Africa/Cairo
أسوان|Aswan|EG|24.0889|32.8998|Africa/Cairo
قنا|Qena|EG|26.1551|32.7160|Africa/Cairo
سوهاج|Sohag|EG|26.5591|31.6957|Africa/Cairo
أسيوط|Asyut|EG|27.1809|31.1837|Africa/Cairo
المنيا|Minya|EG|28.0871|30.7618|Africa/Cairo
بني سويف|Beni Suef|EG|29.0661|31.0994|Africa/Cairo
الفيوم|Faiyum|EG|29.3084|30.8428|Africa/Cairo
بنها (القليوبية)|Banha (Qalyubia)|EG|30.4660|31.1848|Africa/Cairo
شبين الكوم (المنوفية)|Shibin El Kom (Monufia)|EG|30.5545|31.0124|Africa/Cairo
طنطا (الغربية)|Tanta (Gharbia)|EG|30.7865|31.0004|Africa/Cairo
المحلة الكبرى|El Mahalla El Kubra|EG|30.9697|31.1669|Africa/Cairo
الزقازيق (الشرقية)|Zagazig (Sharqia)|EG|30.5877|31.5020|Africa/Cairo
المنصورة (الدقهلية)|Mansoura (Dakahlia)|EG|31.0409|31.3785|Africa/Cairo
دمنهور (البحيرة)|Damanhur (Beheira)|EG|31.0341|30.4682|Africa/Cairo
كفر الشيخ|Kafr El Sheikh|EG|31.1107|30.9388|Africa/Cairo
دمياط|Damietta|EG|31.4165|31.8133|Africa/Cairo
بورسعيد|Port Said|EG|31.2653|32.3019|Africa/Cairo
الإسماعيلية|Ismailia|EG|30.5965|32.2715|Africa/Cairo
السويس|Suez|EG|29.9668|32.5498|Africa/Cairo
العريش (شمال سيناء)|Arish (North Sinai)|EG|31.1316|33.7984|Africa/Cairo
الطور (جنوب سيناء)|El Tor (South Sinai)|EG|28.2364|33.6254|Africa/Cairo
شرم الشيخ|Sharm El Sheikh|EG|27.9158|34.3300|Africa/Cairo
الغردقة (البحر الأحمر)|Hurghada (Red Sea)|EG|27.2579|33.8116|Africa/Cairo
الخارجة (الوادي الجديد)|Kharga (New Valley)|EG|25.4390|30.5586|Africa/Cairo
مرسى مطروح|Marsa Matruh|EG|31.3543|27.2373|Africa/Cairo
الخرطوم|Khartoum|SD|15.5007|32.5599|Africa/Khartoum
طرابلس|Tripoli|LY|32.8872|13.1913|Africa/Tripoli
بنغازي|Benghazi|LY|32.1167|20.0667|Africa/Tripoli
تونس|Tunis|TN|36.8065|10.1815|Africa/Tunis
صفاقس|Sfax|TN|34.7406|10.7603|Africa/Tunis
الجزائر|Algiers|DZ|36.7538|3.0588|Africa/Algiers
وهران|Oran|DZ|35.6971|-0.6308|Africa/Algiers
قسنطينة|Constantine|DZ|36.3650|6.6147|Africa/Algiers
الرباط|Rabat|MA|34.0209|-6.8416|Africa/Casablanca
الدار البيضاء|Casablanca|MA|33.5731|-7.5898|Africa/Casablanca
مراكش|Marrakesh|MA|31.6295|-7.9811|Africa/Casablanca
فاس|Fes|MA|34.0181|-5.0078|Africa/Casablanca
طنجة|Tangier|MA|35.7595|-5.8340|Africa/Casablanca
نواكشوط|Nouakchott|MR|18.0735|-15.9582|Africa/Nouakchott
مقديشو|Mogadishu|SO|2.0469|45.3182|Africa/Mogadishu
جيبوتي|Djibouti|DJ|11.5721|43.1456|Africa/Djibouti
إسطنبول|Istanbul|TR|41.0082|28.9784|Europe/Istanbul
أنقرة|Ankara|TR|39.9334|32.8597|Europe/Istanbul
إزمير|Izmir|TR|38.4237|27.1428|Europe/Istanbul
بورصة|Bursa|TR|40.1885|29.0610|Europe/Istanbul
طهران|Tehran|IR|35.6892|51.3890|Asia/Tehran
مشهد|Mashhad|IR|36.2605|59.6168|Asia/Tehran
كابل|Kabul|AF|34.5553|69.2075|Asia/Kabul
كراتشي|Karachi|PK|24.8607|67.0011|Asia/Karachi
لاهور|Lahore|PK|31.5204|74.3587|Asia/Karachi
إسلام آباد|Islamabad|PK|33.6844|73.0479|Asia/Karachi
بيشاور|Peshawar|PK|34.0151|71.5249|Asia/Karachi
دلهي|Delhi|IN|28.6139|77.2090|Asia/Kolkata
مومباي|Mumbai|IN|19.0760|72.8777|Asia/Kolkata
حيدر آباد|Hyderabad|IN|17.3850|78.4867|Asia/Kolkata
بنغالور|Bengaluru|IN|12.9716|77.5946|Asia/Kolkata
كولكاتا|Kolkata|IN|22.5726|88.3639|Asia/Kolkata
دكا|Dhaka|BD|23.8103|90.4125|Asia/Dhaka
شيتاغونغ|Chattogram|BD|22.3569|91.7832|Asia/Dhaka
جاكرتا|Jakarta|ID|-6.2088|106.8456|Asia/Jakarta
سورابايا|Surabaya|ID|-7.2575|112.7521|Asia/Jakarta
باندونغ|Bandung|ID|-6.9175|107.6191|Asia/Jakarta
ميدان|Medan|ID|3.5952|98.6722|Asia/Jakarta
كوالالمبور|Kuala Lumpur|MY|3.1390|101.6869|Asia/Kuala_Lumpur
سنغافورة|Singapore|SG|1.3521|103.8198|Asia/Singapore
بندر سري بكاوان|Bandar Seri Begawan|BN|4.9031|114.9398|Asia/Brunei
طشقند|Tashkent|UZ|41.2995|69.2401|Asia/Tashkent
ألماتي|Almaty|KZ|43.2220|76.8512|Asia/Almaty
باكو|Baku|AZ|40.4093|49.8671|Asia/Baku
ماليه|Malé|MV|4.1755|73.5093|Indian/Maldives
كولومبو|Colombo|LK|6.9271|79.8612|Asia/Colombo
لاغوس|Lagos|NG|6.5244|3.3792|Africa/Lagos
أبوجا|Abuja|NG|9.0765|7.3986|Africa/Lagos
كانو|Kano|NG|12.0022|8.5920|Africa/Lagos
داكار|Dakar|SN|14.7167|-17.4677|Africa/Dakar
باماكو|Bamako|ML|12.6392|-8.0029|Africa/Bamako
أديس أبابا|Addis Ababa|ET|9.0054|38.7636|Africa/Addis_Ababa
نيروبي|Nairobi|KE|-1.2921|36.8219|Africa/Nairobi
دار السلام|Dar es Salaam|TZ|-6.7924|39.2083|Africa/Dar_es_Salaam
جوهانسبرغ|Johannesburg|ZA|-26.2041|28.0473|Africa/Johannesburg
كيب تاون|Cape Town|ZA|-33.9249|18.4241|Africa/Johannesburg
لندن|London|GB|51.5074|-0.1278|Europe/London
برمنغهام|Birmingham|GB|52.4862|-1.8904|Europe/London
مانشستر|Manchester|GB|53.4808|-2.2426|Europe/London
باريس|Paris|FR|48.8566|2.3522|Europe/Paris
مرسيليا|Marseille|FR|43.2965|5.3698|Europe/Paris
ليون|Lyon|FR|45.7640|4.8357|Europe/Paris
برلين|Berlin|DE|52.5200|13.4050|Europe/Berlin
فرانكفورت|Frankfurt|DE|50.1109|8.6821|Europe/Berlin
ميونخ|Munich|DE|48.1351|11.5820|Europe/Berlin
أمستردام|Amsterdam|NL|52.3676|4.9041|Europe/Amsterdam
بروكسل|Brussels|BE|50.8503|4.3517|Europe/Brussels
ستوكهولم|Stockholm|SE|59.3293|18.0686|Europe/Stockholm
أوسلو|Oslo|NO|59.9139|10.7522|Europe/Oslo
مدريد|Madrid|ES|40.4168|-3.7038|Europe/Madrid
برشلونة|Barcelona|ES|41.3874|2.1686|Europe/Madrid
روما|Rome|IT|41.9028|12.4964|Europe/Rome
ميلانو|Milan|IT|45.4642|9.1900|Europe/Rome
فيينا|Vienna|AT|48.2082|16.3738|Europe/Vienna
زيورخ|Zurich|CH|47.3769|8.5417|Europe/Zurich
سراييفو|Sarajevo|BA|43.8563|18.4131|Europe/Sarajevo
موسكو|Moscow|RU|55.7558|37.6173|Europe/Moscow
قازان|Kazan|RU|55.7963|49.1088|Europe/Moscow
نيويورك|New York|US|40.7128|-74.0060|America/New_York
واشنطن|Washington, D.C.|US|38.9072|-77.0369|America/New_York
شيكاغو|Chicago|US|41.8781|-87.6298|America/Chicago
هيوستن|Houston|US|29.7604|-95.3698|America/Chicago
دالاس|Dallas|US|32.7767|-96.7970|America/Chicago
لوس أنجلوس|Los Angeles|US|34.0522|-118.2437|America/Los_Angeles
ديترويت|Detroit|US|42.3314|-83.0458|America/Detroit
تورنتو|Toronto|CA|43.6532|-79.3832|America/Toronto
مونتريال|Montreal|CA|45.5019|-73.5674|America/Toronto
فانكوفر|Vancouver|CA|49.2827|-123.1207|America/Vancouver
ساو باولو|São Paulo|BR|-23.5505|-46.6333|America/Sao_Paulo
سيدني|Sydney|AU|-33.8688|151.2093|Australia/Sydney
ملبورن|Melbourne|AU|-37.8136|144.9631|Australia/Melbourne
أوكلاند|Auckland|NZ|-36.8509|174.7645|Pacific/Auckland
بكين|Beijing|CN|39.9042|116.4074|Asia/Shanghai
طوكيو|Tokyo|JP|35.6762|139.6503|Asia/Tokyo
سيول|Seoul|KR|37.5665|126.9780|Asia/Seoul`;
  IC.CITIES = RAW.split('\n').map(r => {
    const p = r.split('|');
    return { ar: p[0], en: p[1], cc: p[2], lat: +p[3], lng: +p[4], tz: p[5] };
  });
  /* Egypt at markaz level: every governorate's centers and towns,
     so GPS naming and prayer times follow the user's actual place
     (e.g. إسنا، الأقصر), not only the governorate capital. */
  if (Array.isArray(window.EGYPT_PLACES)) {
    const seen = new Set(IC.CITIES.filter(c => c.cc === 'EG').map(c => c.ar));
    for (const p of window.EGYPT_PLACES) {
      if (!p || !p.ar || seen.has(p.ar)) continue;
      seen.add(p.ar);
      IC.CITIES.push({ ar: p.ar, en: p.en || p.ar, cc: 'EG', lat: +p.lat, lng: +p.lng, tz: 'Africa/Cairo', gov: p.gov || '', govEn: p.govEn || '' });
    }
  }
  IC.cityName = c => {
    const base = IC.L(c.ar, c.en);
    const gov = IC.L(c.gov || '', c.govEn || '');
    return gov && gov !== base ? base + IC.L('، ', ', ') + gov : base;
  };
  IC.countryName = cc => (IC.COUNTRIES[cc] ? IC.L(IC.COUNTRIES[cc][0], IC.COUNTRIES[cc][1]) : '');
  IC.nearestCity = function (lat, lng) {
    let best = null, bd = 1e9;
    for (const c of IC.CITIES) {
      const d = Math.hypot(c.lat - lat, (c.lng - lng) * Math.cos(lat * Math.PI / 180)) * 111;
      if (d < bd) { bd = d; best = c; }
    }
    return { city: best, km: bd };
  };
})(window.IC);
