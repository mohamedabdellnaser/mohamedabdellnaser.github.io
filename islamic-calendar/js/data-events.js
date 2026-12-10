/* Islamic occasions. Text pairs are [Arabic, English]. Hadith references name the collection and number. */
(function (IC) {
  'use strict';
  IC.tx = p => (Array.isArray(p) ? IC.L(p[0], p[1]) : p);

  IC.EVENTS = [
    {
      id: 'newyear', m: 1, d: 1, icon: 'crescent', major: true,
      name: ['رأس السنة الهجرية', 'Islamic New Year'],
      about: ['أول يوم من شهر الله المحرّم، وبه تبدأ السنة الهجرية. وُضع التقويم الهجري في خلافة عمر بن الخطاب رضي الله عنه بمشورة الصحابة، وجعلوا مبدأه سنة هجرة النبي ﷺ من مكة إلى المدينة. والمحرّم أحد الأشهر الأربعة الحُرُم.',
        'The first day of Muharram, which opens the Hijri year. The calendar was established during the caliphate of ‘Umar ibn al-Khattab (may Allah be pleased with him) in consultation with the Companions, counting from the year of the Prophet’s ﷺ migration to Madinah. Muharram is one of the four sacred months.'],
      virtue: [
        { t: ['«أفضلُ الصيامِ بعدَ رمضانَ شهرُ اللهِ المحرَّمُ، وأفضلُ الصلاةِ بعدَ الفريضةِ صلاةُ الليلِ»', '“The best fasting after Ramadan is in Allah’s month of Muharram, and the best prayer after the obligatory prayer is the night prayer.”'], src: ['صحيح مسلم (1163)', 'Sahih Muslim (1163)'] }
      ],
      deeds: [
        ['الإكثار من صيام التطوع في شهر المحرّم', 'Fast voluntary days during Muharram'],
        ['محاسبة النفس وتجديد التوبة مع بداية عام جديد', 'Take stock of yourself and renew repentance as the year begins'],
        ['الاستعداد لصيام تاسوعاء وعاشوراء', 'Prepare to fast the 9th and 10th of Muharram'],
        ['تذكّر دروس الهجرة النبوية وقراءة السيرة', 'Reflect on the lessons of the Hijrah and read the Seerah']
      ],
      duas: [],
      note: ['لم يثبت عن النبي ﷺ دعاء أو عبادة خاصة بأول يوم من السنة الهجرية، ويبقى الدعاء العام مشروعاً في كل وقت.', 'No specific supplication or act of worship for the first day of the year is authentically reported from the Prophet ﷺ; general supplication remains welcome at any time.']
    },
    {
      id: 'ashura', m: 1, d: 10, icon: 'star', major: true,
      name: ['يوم عاشوراء', 'Day of ‘Ashura'],
      about: ['اليوم العاشر من المحرّم، وهو اليوم الذي نجّى الله فيه موسى عليه السلام وقومه من فرعون، فصامه موسى شكراً لله، وصامه النبي ﷺ وأمر بصيامه.',
        'The 10th of Muharram: the day Allah saved Musa (peace be upon him) and his people from Pharaoh. Musa fasted it in gratitude, and the Prophet ﷺ fasted it and instructed that it be fasted.'],
      virtue: [
        { t: ['«صيامُ يومِ عاشوراءَ، أحتسبُ على اللهِ أن يُكفِّرَ السنةَ التي قبلَه»', '“Fasting the day of ‘Ashura — I hope from Allah that it expiates the year before it.”'], src: ['صحيح مسلم (1162)', 'Sahih Muslim (1162)'] },
        { t: ['قدم النبي ﷺ المدينة فرأى اليهود تصوم يوم عاشوراء، فقال: «ما هذا؟» قالوا: هذا يوم صالح، هذا يوم نجّى الله بني إسرائيل من عدوهم فصامه موسى. قال: «فأنا أحقُّ بموسى منكم» فصامه وأمر بصيامه.', 'When the Prophet ﷺ came to Madinah he found the Jews fasting ‘Ashura. They said it was the day Allah saved the Children of Israel from their enemy, so Musa fasted it. He said: “I have more right to Musa than you,” so he fasted it and ordered that it be fasted.'], src: ['صحيح البخاري (2004)، صحيح مسلم (1130)', 'Sahih al-Bukhari (2004), Sahih Muslim (1130)'] }
      ],
      deeds: [
        ['صيام يوم العاشر من المحرّم', 'Fast the 10th of Muharram'],
        ['يُستحب صيام اليوم التاسع (تاسوعاء) معه؛ لقوله ﷺ: «لئن بقيتُ إلى قابلٍ لأصومنَّ التاسع» — صحيح مسلم (1134)', 'It is recommended to also fast the 9th (Tasu‘a), as he ﷺ said: “If I live until next year, I will fast the ninth.” — Sahih Muslim (1134)'],
        ['الإكثار من الذكر والدعاء والاستغفار', 'Increase remembrance, supplication and seeking forgiveness']
      ],
      duas: [],
      note: ['لم يثبت دعاء مخصوص بيوم عاشوراء، والعبادة الثابتة فيه هي الصيام.', 'No specific supplication for ‘Ashura is authentically established; the established worship of the day is fasting.']
    },
    {
      id: 'mawlid', m: 3, d: 12, icon: 'heart', major: true,
      name: ['المولد النبوي الشريف', 'The Prophet’s Birth (Mawlid)'],
      about: ['وُلد النبي محمد ﷺ بمكة عام الفيل في يوم الاثنين من شهر ربيع الأول. واختلف المؤرخون في تحديد اليوم، والمشهور أنه الثاني عشر. وتتفاوت آراء العلماء في إحياء هذه المناسبة، والمتفق عليه بين المسلمين هو محبة النبي ﷺ واتباع سنته والإكثار من الصلاة عليه.',
        'The Prophet Muhammad ﷺ was born in Makkah in the Year of the Elephant, on a Monday in Rabi‘ al-Awwal. Historians differ on the exact day; the 12th is the best known. Scholars hold different views on commemorating the occasion; what all Muslims agree on is loving the Prophet ﷺ, following his Sunnah and sending abundant blessings upon him.'],
      virtue: [
        { t: ['سُئل رسول الله ﷺ عن صوم يوم الاثنين فقال: «ذاك يومٌ وُلدتُ فيه، ويومٌ بُعثتُ — أو أُنزل عليَّ — فيه»', 'The Messenger of Allah ﷺ was asked about fasting on Monday and said: “That is the day I was born, and the day I was sent — or revelation came to me.”'], src: ['صحيح مسلم (1162)', 'Sahih Muslim (1162)'] },
        { t: ['«من صلّى عليَّ صلاةً صلّى الله عليه بها عشراً»', '“Whoever sends one blessing upon me, Allah sends ten blessings upon him.”'], src: ['صحيح مسلم (408)', 'Sahih Muslim (408)'] }
      ],
      deeds: [
        ['الإكثار من الصلاة والسلام على النبي ﷺ', 'Send abundant blessings and peace upon the Prophet ﷺ'],
        ['قراءة السيرة النبوية وتعلّم شمائله ﷺ', 'Read the Seerah and learn his noble character'],
        ['اتباع سنته والاقتداء بأخلاقه', 'Follow his Sunnah and emulate his manners'],
        ['صيام يوم الاثنين اقتداءً به ﷺ', 'Fast Mondays, following his example']
      ],
      duas: [
        { t: ['اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ', 'O Allah, send prayers upon Muhammad and the family of Muhammad as You sent prayers upon Ibrahim and the family of Ibrahim; You are Praiseworthy, Glorious. O Allah, bless Muhammad and the family of Muhammad as You blessed Ibrahim and the family of Ibrahim; You are Praiseworthy, Glorious.'], src: ['صحيح البخاري (3370)', 'Sahih al-Bukhari (3370)'] }
      ]
    },
    {
      id: 'isra', m: 7, d: 27, icon: 'mosque', major: true,
      name: ['الإسراء والمعراج', 'Al-Isra’ wal-Mi‘raj'],
      about: ['أُسري بالنبي ﷺ ليلاً من المسجد الحرام إلى المسجد الأقصى، ثم عُرج به إلى السماوات العُلى، وفي تلك الرحلة فُرضت الصلوات الخمس. ولم يثبت بدليل صحيح تحديد تاريخ هذه الحادثة، والمشهور عند كثير من الناس أنها ليلة السابع والعشرين من رجب.',
        'The Prophet ﷺ was taken by night from al-Masjid al-Haram to al-Masjid al-Aqsa and then raised through the heavens; on that journey the five daily prayers were prescribed. Its exact date is not established by authentic evidence; the 27th of Rajab is the date commonly known.'],
      ayah: '17:1',
      virtue: [
        { t: ['في حديث المعراج أن الله تعالى فرض على النبي ﷺ وأمته خمسين صلاة، فلم يزل يراجع ربه حتى قال: «هي خمسٌ وهي خمسون، لا يُبدَّل القول لديَّ».', 'In the hadith of the Mi‘raj, fifty prayers were first prescribed; the Prophet ﷺ kept returning to his Lord until He said: “They are five and they are fifty (in reward); My word does not change.”'], src: ['صحيح البخاري (349)، صحيح مسلم (163)', 'Sahih al-Bukhari (349), Sahih Muslim (163)'] }
      ],
      deeds: [
        ['المحافظة على الصلوات الخمس في أوقاتها، فهي هدية المعراج', 'Guard the five daily prayers on time — the gift of the Mi‘raj'],
        ['تدبّر مطلع سورة الإسراء وأوائل سورة النجم', 'Reflect on the opening of Surat al-Isra’ and the beginning of Surat al-Najm'],
        ['قراءة أحاديث الإسراء والمعراج من مصادرها الصحيحة', 'Read the authentic narrations of the journey'],
        ['تذكّر مكانة المسجد الأقصى والدعاء لأهله', 'Remember the standing of al-Masjid al-Aqsa and pray for its people']
      ],
      duas: [],
      note: ['لم يثبت تخصيص هذه الليلة بصلاة أو صيام أو دعاء معيّن.', 'No particular prayer, fast or supplication is authentically established for this night.']
    },
    {
      id: 'shaban15', m: 8, d: 15, icon: 'moon', major: true,
      name: ['ليلة النصف من شعبان', 'Mid-Sha‘ban'],
      about: ['ليلة الخامس عشر من شعبان. وردت في فضلها أحاديث حسّن بعضَها عددٌ من أهل العلم، واختلف العلماء في تخصيصها بعبادة معيّنة. والثابت أن النبي ﷺ كان يكثر من الصيام في شهر شعبان.',
        'The night of the 15th of Sha‘ban. Several narrations mention its virtue, some of which were graded acceptable by a number of scholars; scholars differ over singling it out for particular worship. What is well established is that the Prophet ﷺ fasted much of Sha‘ban.'],
      virtue: [
        { t: ['«إنَّ اللهَ ليطَّلعُ في ليلةِ النصفِ من شعبانَ، فيغفرُ لجميعِ خلقِه إلا لمشركٍ أو مشاحنٍ»', '“Allah looks upon His creation on the night of mid-Sha‘ban and forgives all of them, except one who associates partners with Him or one who harbours enmity.”'], src: ['سنن ابن ماجه (1390)، وحسّنه الألباني', 'Sunan Ibn Majah (1390); graded hasan by al-Albani'] },
        { t: ['قالت عائشة رضي الله عنها: «ما رأيتُ رسولَ الله ﷺ استكمل صيامَ شهرٍ إلا رمضان، وما رأيتُه أكثرَ صياماً منه في شعبان»', '‘A’ishah (may Allah be pleased with her) said: “I never saw the Messenger of Allah ﷺ complete a month of fasting except Ramadan, and I never saw him fast more than in Sha‘ban.”'], src: ['صحيح البخاري (1969)، صحيح مسلم (1156)', 'Sahih al-Bukhari (1969), Sahih Muslim (1156)'] }
      ],
      deeds: [
        ['الإكثار من الصيام في شعبان استعداداً لرمضان', 'Fast often in Sha‘ban in preparation for Ramadan'],
        ['سلامة الصدر وترك الشحناء والخصومة', 'Clear the heart of grudges and end disputes'],
        ['التوبة والاستغفار', 'Repent and seek forgiveness'],
        ['صيام الأيام البيض (13 و14 و15) كسائر الشهور', 'Fast the White Days (13th–15th) as in every month']
      ],
      duas: [],
      note: ['لم يثبت دعاء أو صلاة مخصوصة بهذه الليلة.', 'No specific supplication or prayer is authentically established for this night.']
    },
    {
      id: 'ramadan', m: 9, d: 1, icon: 'crescent', major: true,
      name: ['بداية شهر رمضان', 'Start of Ramadan'],
      about: ['شهر الصيام والقرآن، وصيامه الركن الرابع من أركان الإسلام. يثبت دخوله برؤية الهلال أو بإكمال شعبان ثلاثين يوماً.',
        'The month of fasting and the Qur’an; fasting it is the fourth pillar of Islam. It begins with the sighting of the crescent or the completion of thirty days of Sha‘ban.'],
      ayah: '2:185',
      virtue: [
        { t: ['«من صام رمضانَ إيماناً واحتساباً غُفر له ما تقدَّم من ذنبه»', '“Whoever fasts Ramadan out of faith and seeking reward, his previous sins are forgiven.”'], src: ['صحيح البخاري (38)، صحيح مسلم (760)', 'Sahih al-Bukhari (38), Sahih Muslim (760)'] },
        { t: ['«إذا جاء رمضانُ فُتِّحت أبوابُ الجنة، وغُلِّقت أبوابُ النار، وصُفِّدت الشياطين»', '“When Ramadan comes, the gates of Paradise are opened, the gates of Hell are closed and the devils are chained.”'], src: ['صحيح البخاري (1899)، صحيح مسلم (1079)', 'Sahih al-Bukhari (1899), Sahih Muslim (1079)'] }
      ],
      deeds: [
        ['صيام الشهر مع تبييت النية من الليل', 'Fast the month, making the intention before dawn'],
        ['صلاة التراويح وقيام الليل', 'Pray Tarawih and the night prayer'],
        ['الإكثار من تلاوة القرآن وختمه', 'Recite the Qur’an often and aim to complete it'],
        ['الصدقة وتفطير الصائمين', 'Give charity and provide iftar for those fasting'],
        ['تعجيل الفطر وتأخير السحور', 'Hasten the iftar and delay the suhoor']
      ],
      duas: [
        { t: ['اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِاليُمْنِ وَالإِيمَانِ، وَالسَّلَامَةِ وَالإِسْلَامِ، رَبِّي وَرَبُّكَ اللهُ', 'O Allah, bring this crescent upon us with blessing and faith, safety and Islam. My Lord and your Lord is Allah.'], src: ['عند رؤية الهلال — سنن الترمذي (3451)', 'On sighting the crescent — Jami‘ al-Tirmidhi (3451)'] },
        { t: ['ذَهَبَ الظَّمَأُ، وَابْتَلَّتِ العُرُوقُ، وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللهُ', 'The thirst is gone, the veins are moistened and the reward is assured, if Allah wills.'], src: ['عند الإفطار — سنن أبي داود (2357)', 'On breaking the fast — Sunan Abi Dawud (2357)'] }
      ]
    },
    {
      id: 'qadr', m: 9, d: 21, icon: 'star', major: true,
      label: ['العشر الأواخر من رمضان', 'Last ten nights of Ramadan'],
      name: ['ليلة القدر', 'Laylat al-Qadr'],
      about: ['ليلة أُنزل فيها القرآن، وهي خير من ألف شهر. لم تُحدَّد بليلة بعينها، وإنما تُلتمس في العشر الأواخر من رمضان، وهي في الليالي الوترية (21 و23 و25 و27 و29) أرجى. وتبدأ الليلة من غروب شمس اليوم الذي قبلها.',
        'The night in which the Qur’an was sent down, better than a thousand months. It is not fixed to one night; it is sought in the last ten nights of Ramadan, most hopefully on the odd nights (21st, 23rd, 25th, 27th, 29th). Each night begins at sunset of the preceding day.'],
      ayah: '97:1-5',
      virtue: [
        { t: ['«تحرَّوا ليلةَ القدرِ في الوترِ من العشرِ الأواخرِ من رمضان»', '“Seek Laylat al-Qadr in the odd nights of the last ten of Ramadan.”'], src: ['صحيح البخاري (2017)', 'Sahih al-Bukhari (2017)'] },
        { t: ['«من قام ليلةَ القدرِ إيماناً واحتساباً غُفر له ما تقدَّم من ذنبه»', '“Whoever stands in prayer on Laylat al-Qadr out of faith and seeking reward, his previous sins are forgiven.”'], src: ['صحيح البخاري (1901)، صحيح مسلم (760)', 'Sahih al-Bukhari (1901), Sahih Muslim (760)'] }
      ],
      deeds: [
        ['قيام الليل والاجتهاد في العشر الأواخر كلها', 'Stand in night prayer and strive throughout all ten nights'],
        ['الاعتكاف في المسجد لمن تيسّر له', 'Observe i‘tikaf in the mosque if able'],
        ['الإكثار من الدعاء وتلاوة القرآن', 'Supplicate and recite the Qur’an abundantly'],
        ['إيقاظ الأهل للعبادة', 'Wake your family for worship']
      ],
      duas: [
        { t: ['اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ العَفْوَ فَاعْفُ عَنِّي', 'O Allah, You are Pardoning and love to pardon, so pardon me.'], src: ['سنن الترمذي (3513)، سنن ابن ماجه (3850)', 'Jami‘ al-Tirmidhi (3513), Sunan Ibn Majah (3850)'] }
      ]
    },
    {
      id: 'fitr', m: 10, d: 1, icon: 'star', major: true,
      name: ['عيد الفطر', 'Eid al-Fitr'],
      about: ['أول يوم من شوال، يفرح فيه المسلمون بإتمام صيام رمضان، ويحرم صومه. تُخرَج زكاة الفطر قبل صلاة العيد.',
        'The first day of Shawwal, when Muslims celebrate completing the fast of Ramadan; fasting on this day is prohibited. Zakat al-Fitr is given before the Eid prayer.'],
      virtue: [
        { t: ['«كان النبي ﷺ لا يغدو يومَ الفطرِ حتى يأكلَ تمراتٍ… ويأكلهنَّ وتراً»', '“The Prophet ﷺ would not go out on the day of Fitr until he had eaten some dates… an odd number of them.”'], src: ['صحيح البخاري (953)', 'Sahih al-Bukhari (953)'] },
        { t: ['«من صام رمضانَ ثم أتبعَه ستاً من شوالٍ كان كصيامِ الدهر»', '“Whoever fasts Ramadan and follows it with six days of Shawwal, it is as if he fasted the whole year.”'], src: ['صحيح مسلم (1164)', 'Sahih Muslim (1164)'] }
      ],
      deeds: [
        ['إخراج زكاة الفطر قبل الخروج إلى الصلاة — صحيح البخاري (1503)', 'Give Zakat al-Fitr before leaving for the prayer — Sahih al-Bukhari (1503)'],
        ['الاغتسال والتطيّب ولبس أحسن الثياب', 'Bathe, wear perfume and dress in your best clothes'],
        ['أكل تمرات وتراً قبل الخروج', 'Eat an odd number of dates before going out'],
        ['التكبير من ليلة العيد إلى صلاة العيد', 'Recite the takbir from the eve of Eid until the prayer'],
        ['أداء صلاة العيد والذهاب من طريق والعودة من آخر — صحيح البخاري (986)', 'Pray the Eid prayer, going by one route and returning by another — Sahih al-Bukhari (986)'],
        ['صلة الأرحام والتهنئة بقول: «تقبّل الله منا ومنكم»', 'Visit relatives and greet with: “May Allah accept from us and from you”'],
        ['صيام ستة أيام من شوال بعد العيد', 'Fast six days of Shawwal after Eid']
      ],
      duas: [
        { t: ['اللهُ أَكْبَرُ، اللهُ أَكْبَرُ، لَا إِلَهَ إِلَّا اللهُ، وَاللهُ أَكْبَرُ، اللهُ أَكْبَرُ، وَللهِ الحَمْدُ', 'Allah is the Greatest, Allah is the Greatest; there is no god but Allah. Allah is the Greatest, Allah is the Greatest, and to Allah belongs all praise.'], src: ['صيغة التكبير المروية عن ابن مسعود رضي الله عنه — مصنف ابن أبي شيبة', 'Takbir wording reported from Ibn Mas‘ud (may Allah be pleased with him) — Musannaf Ibn Abi Shaybah'] }
      ]
    },
    {
      id: 'arafah', m: 12, d: 9, icon: 'mosque', major: true,
      name: ['يوم عرفة', 'Day of ‘Arafah'],
      about: ['اليوم التاسع من ذي الحجة، يقف فيه الحجاج بعرفة وهو ركن الحج الأعظم. وفيه نزل قوله تعالى: ﴿ٱلۡيَوۡمَ أَكۡمَلۡتُ لَكُمۡ دِينَكُمۡ﴾ كما في صحيح البخاري (45).',
        'The 9th of Dhu al-Hijjah, when pilgrims stand at ‘Arafah — the greatest pillar of Hajj. On this day the verse “This day I have perfected for you your religion” was revealed, as in Sahih al-Bukhari (45).'],
      virtue: [
        { t: ['«صيامُ يومِ عرفةَ، أحتسبُ على اللهِ أن يُكفِّرَ السنةَ التي قبلَه والسنةَ التي بعدَه»', '“Fasting the day of ‘Arafah — I hope from Allah that it expiates the year before it and the year after it.”'], src: ['صحيح مسلم (1162)', 'Sahih Muslim (1162)'] },
        { t: ['«ما من يومٍ أكثرَ من أن يُعتِقَ اللهُ فيه عبداً من النارِ من يومِ عرفة»', '“There is no day on which Allah frees more servants from the Fire than the day of ‘Arafah.”'], src: ['صحيح مسلم (1348)', 'Sahih Muslim (1348)'] }
      ],
      deeds: [
        ['صيامه لغير الحاج', 'Fast the day (for those not performing Hajj)'],
        ['الإكثار من الدعاء والتهليل، خاصة آخر النهار', 'Supplicate and declare Allah’s oneness abundantly, especially late in the day'],
        ['بدء التكبير المقيّد بعد الصلوات من فجر يوم عرفة', 'Begin the takbir after each prayer from Fajr of ‘Arafah'],
        ['التوبة والاستغفار وحفظ الجوارح', 'Repent, seek forgiveness and guard your limbs from sin']
      ],
      duas: [
        { t: ['لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ المُلْكُ وَلَهُ الحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', 'There is no god but Allah alone, with no partner. His is the dominion and His is the praise, and He is able to do all things.'], src: ['«خيرُ الدعاءِ دعاءُ يومِ عرفة…» — سنن الترمذي (3585)', '“The best supplication is that of the day of ‘Arafah…” — Jami‘ al-Tirmidhi (3585)'] }
      ]
    },
    {
      id: 'adha', m: 12, d: 10, icon: 'star', major: true,
      name: ['عيد الأضحى', 'Eid al-Adha'],
      about: ['يوم النحر، العاشر من ذي الحجة، وهو يوم الحج الأكبر. يصلي المسلمون صلاة العيد ثم يذبحون أضاحيهم تقرباً إلى الله، ويحرم صومه.',
        'The Day of Sacrifice, the 10th of Dhu al-Hijjah and the greatest day of Hajj. Muslims pray the Eid prayer and then offer their sacrifices seeking closeness to Allah; fasting on this day is prohibited.'],
      ayah: '22:37',
      virtue: [
        { t: ['«إنَّ أعظمَ الأيامِ عندَ اللهِ تبارك وتعالى يومُ النحرِ، ثم يومُ القَرِّ»', '“The greatest of days before Allah is the Day of Sacrifice, then the day of rest (the 11th).”'], src: ['سنن أبي داود (1765)', 'Sunan Abi Dawud (1765)'] }
      ],
      deeds: [
        ['أداء صلاة العيد', 'Pray the Eid prayer'],
        ['ذبح الأضحية بعد الصلاة — صحيح البخاري (5545)', 'Offer the sacrifice after the prayer — Sahih al-Bukhari (5545)'],
        ['ألّا يأكل حتى يرجع من الصلاة فيأكل من أضحيته — سنن الترمذي (542)', 'Do not eat until returning from the prayer, then eat from the sacrifice — Jami‘ al-Tirmidhi (542)'],
        ['التكبير المطلق والمقيّد بعد الصلوات', 'Recite the takbir generally and after each prayer'],
        ['الأكل من الأضحية والتصدق والإهداء منها', 'Eat from the sacrifice, give some in charity and gift some'],
        ['صلة الأرحام وإدخال السرور على الأهل', 'Visit relatives and bring joy to your family']
      ],
      duas: [
        { t: ['اللهُ أَكْبَرُ، اللهُ أَكْبَرُ، لَا إِلَهَ إِلَّا اللهُ، وَاللهُ أَكْبَرُ، اللهُ أَكْبَرُ، وَللهِ الحَمْدُ', 'Allah is the Greatest, Allah is the Greatest; there is no god but Allah. Allah is the Greatest, Allah is the Greatest, and to Allah belongs all praise.'], src: ['صيغة التكبير المروية عن ابن مسعود رضي الله عنه — مصنف ابن أبي شيبة', 'Takbir wording reported from Ibn Mas‘ud (may Allah be pleased with him) — Musannaf Ibn Abi Shaybah'] },
        { t: ['بِسْمِ اللهِ، وَاللهُ أَكْبَرُ', 'In the name of Allah; Allah is the Greatest.'], src: ['عند ذبح الأضحية — صحيح البخاري (5565)، صحيح مسلم (1966)', 'When slaughtering the sacrifice — Sahih al-Bukhari (5565), Sahih Muslim (1966)'] }
      ]
    },
    {
      id: 'tashreeq', m: 12, d: 11, days: 3, icon: 'sun', major: true,
      name: ['أيام التشريق', 'Days of Tashreeq'],
      about: ['الأيام الثلاثة التي تلي يوم النحر: الحادي عشر والثاني عشر والثالث عشر من ذي الحجة. وهي الأيام المعدودات المذكورة في القرآن، ويحرم صومها إلا للحاج الذي لم يجد الهدي.',
        'The three days after the Day of Sacrifice: the 11th, 12th and 13th of Dhu al-Hijjah. They are the “appointed days” mentioned in the Qur’an; fasting them is prohibited, except for a pilgrim who has no sacrificial animal.'],
      ayah: '2:203',
      virtue: [
        { t: ['«أيامُ التشريقِ أيامُ أكلٍ وشربٍ وذكرٍ لله»', '“The days of Tashreeq are days of eating, drinking and remembering Allah.”'], src: ['صحيح مسلم (1141)', 'Sahih Muslim (1141)'] }
      ],
      deeds: [
        ['الإكثار من ذكر الله والتكبير بعد الصلوات إلى عصر اليوم الثالث عشر', 'Remember Allah often and recite the takbir after prayers until ‘Asr of the 13th'],
        ['ذبح الأضحية لمن لم يذبح يوم العيد، وينتهي وقتها بغروب شمس الثالث عشر', 'Offer the sacrifice if not done on Eid day; its time ends at sunset on the 13th'],
        ['التوسعة على الأهل وشكر الله على نعمه', 'Be generous to your family and thank Allah for His blessings'],
        ['عدم صيام هذه الأيام', 'Do not fast on these days']
      ],
      duas: [
        { t: ['رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', 'Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.'], src: ['كان أكثرَ دعاء النبي ﷺ — صحيح البخاري (6389)، صحيح مسلم (2690)', 'The most frequent supplication of the Prophet ﷺ — Sahih al-Bukhari (6389), Sahih Muslim (2690)'] }
      ]
    }
  ];

  /* Occurrences ------------------------------------------------------- */
  IC.eventById = id => IC.EVENTS.find(e => e.id === id);
  /* Fixed occasions that fall on a given Hijri month/day */
  IC.eventsOnH = function (h) {
    return IC.EVENTS.filter(e => e.m === h.m && h.d >= e.d && h.d < e.d + (e.days || 1));
  };
  IC.personalOn = function (date, h) {
    const g = IC.D.parts(date);
    return (IC.S.get('personal') || []).filter(p => {
      if (p.cal === 'h') return p.m === h.m && p.d === h.d && (p.repeat || p.y === h.y);
      return p.m === g.m && p.d === g.d && (p.repeat || p.y === g.y);
    });
  };
  /* Next occurrence (today or later) of a fixed occasion */
  IC.nextOccurrence = function (ev, from) {
    from = from || IC.today();
    const h = IC.H.fromG(from);
    for (let y = h.y; y <= h.y + 2; y++) {
      const g = IC.H.toG(y, ev.m, ev.d);
      if (!g) continue;
      const end = IC.D.add(g, (ev.days || 1) - 1);
      if (IC.D.diff(end, from) >= 0) return { ev, date: g, hy: y, days: Math.max(0, IC.D.diff(g, from)), ongoing: IC.D.diff(g, from) <= 0 };
    }
    return null;
  };
  IC.upcomingEvents = function () {
    return IC.EVENTS.map(e => IC.nextOccurrence(e)).filter(Boolean).sort((a, b) => a.date - b.date);
  };
  IC.nextPersonal = function (p, from) {
    from = from || IC.today();
    if (p.cal === 'h') {
      const h = IC.H.fromG(from);
      const years = p.repeat ? [h.y, h.y + 1, h.y + 2] : [p.y];
      for (const y of years) {
        let g = IC.H.toG(y, p.m, p.d) || IC.H.toG(y, p.m, 29);
        if (g && IC.D.diff(g, from) >= 0) return g;
      }
      return null;
    }
    const gy = from.getUTCFullYear();
    const years = p.repeat ? [gy, gy + 1] : [p.y];
    for (const y of years) {
      const g = IC.D.make(y, p.m, p.d);
      if (IC.D.diff(g, from) >= 0) return g;
    }
    return null;
  };
  /* Day flags used by the calendar and reminders */
  IC.dayInfo = function (date) {
    const h = IC.H.fromG(date), dow = IC.D.dow(date);
    const noFast = (h.m === 10 && h.d === 1) || (h.m === 12 && h.d >= 10 && h.d <= 13);
    const white = h.d >= 13 && h.d <= 15 && !(h.m === 12 && h.d === 13);
    const monThu = (dow === 1 || dow === 4) && !noFast;
    let fast = null;
    if (!noFast) {
      if (h.m === 9) fast = { kind: 'ramadan', label: ['صيام رمضان', 'Ramadan fast'] };
      else if (h.m === 12 && h.d === 9) fast = { kind: 'arafah', label: ['يوم عرفة', 'Day of \u2018Arafah'] };
      else if (h.m === 1 && h.d === 10) fast = { kind: 'ashura', label: ['يوم عاشوراء', '\u2018Ashura'] };
      else if (h.m === 1 && h.d === 9) fast = { kind: 'tasua', label: ['تاسوعاء', 'Tasu\u2018a'] };
      else if (h.m === 12 && h.d >= 1 && h.d <= 8) fast = { kind: 'dhulhijjah', label: ['من عشر ذي الحجة', 'First ten of Dhul-Hijjah'] };
      else if (h.m === 10 && h.d >= 2 && h.d <= 7) fast = { kind: 'shawwal', label: ['من الست من شوال', 'Six of Shawwal'] };
      else if (white) fast = { kind: 'white', label: ['الأيام البيض', 'White Days'] };
      else if (monThu) fast = { kind: 'monthu', label: ['صيام الاثنين والخميس', 'Monday & Thursday fast'] };
    }
    return {
      h, dow, friday: dow === 5, white, monThu, fast,
      oddNight: h.m === 9 && h.d >= 21 && h.d % 2 === 1,
      events: IC.eventsOnH(h), personal: IC.personalOn(date, h), noFast
    };
  };
  IC.fastVirtue = function (kind) {
    const V = {
      ramadan: ['صيام رمضان ركن من أركان الإسلام', 'Fasting Ramadan is a pillar of Islam'],
      arafah: ['صيامه يكفّر السنة الماضية والباقية — صحيح مسلم', 'Fasting it expiates the past and coming years — Sahih Muslim'],
      ashura: ['صيامه يكفّر السنة التي قبله — صحيح مسلم', 'Fasting it expiates the previous year — Sahih Muslim'],
      tasua: ['يُستحب صيامه مع عاشوراء — صحيح مسلم', 'Recommended to fast with \u2018Ashura — Sahih Muslim'],
      dhulhijjah: ['العمل الصالح فيها أحب إلى الله — صحيح البخاري', 'Righteous deeds in these days are most beloved to Allah — Sahih al-Bukhari'],
      shawwal: ['من صام رمضان ثم أتبعه ستاً من شوال كان كصيام الدهر — صحيح مسلم', 'Whoever fasts Ramadan then six of Shawwal, it is as if he fasted the year — Sahih Muslim'],
      white: ['صيام ثلاثة أيام من كل شهر كصيام الدهر — متفق عليه', 'Fasting three days of every month is like fasting the whole year — agreed upon'],
      monthu: ['تُعرض الأعمال يوم الاثنين والخميس — سنن الترمذي', 'Deeds are presented on Mondays and Thursdays — Sunan al-Tirmidhi']
    };
    return V[kind] || null;
  };
  /* Next fasting day on/after `from` (skips today when after=true) */
  IC.nextFastDay = function (from, after) {
    for (let i = after ? 1 : 0; i < 45; i++) {
      const date = IC.D.add(from, i), info = IC.dayInfo(date);
      if (info.fast) return { date, info, inDays: i };
    }
    return null;
  };
})(window.IC);
