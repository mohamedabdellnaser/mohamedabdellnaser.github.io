/* Adhkar and supplications. Qur'anic passages are referenced (q:) and pulled from the bundled mushaf text.
   Each item: t [ar, en], s [source ar, source en], n repetitions, note (optional) */
(function (IC) {
  'use strict';
  const B = ['صحيح البخاري', 'Sahih al-Bukhari'], M = ['صحيح مسلم', 'Sahih Muslim'], AD = ['سنن أبي داود', 'Sunan Abi Dawud'],
    T = ['سنن الترمذي', 'Jami‘ al-Tirmidhi'], IM = ['سنن ابن ماجه', 'Sunan Ibn Majah'];
  const src = (...parts) => {
    const ar = [], en = [];
    for (let i = 0; i < parts.length; i += 2) { ar.push(parts[i][0] + (parts[i + 1] ? ' (' + parts[i + 1] + ')' : '')); en.push(parts[i][1] + (parts[i + 1] ? ' (' + parts[i + 1] + ')' : '')); }
    return [ar.join('، '), en.join(', ')];
  };

  const kursi = { q: '2:255', n: 1 };
  const threeQuls = { q: ['112:1-4', '113:1-5', '114:1-6'], n: 3 };
  const sayyid = {
    t: ['اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
      'O Allah, You are my Lord; there is no god but You. You created me and I am Your servant, and I keep Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favour upon me and I acknowledge my sin, so forgive me, for none forgives sins but You.'],
    s: src(B, 6306), n: 1, note: ['سيد الاستغفار', 'The master supplication for forgiveness']
  };
  const afiyah = {
    t: ['اللَّهُمَّ إِنِّي أَسْأَلُكَ العَفْوَ وَالعَافِيَةَ فِي الدُّنْيَا وَالآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ العَفْوَ وَالعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي، وَعَنْ يَمِينِي وَعَنْ شِمَالِي، وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي',
      'O Allah, I ask You for pardon and well-being in this world and the Hereafter. O Allah, I ask You for pardon and well-being in my religion, my worldly affairs, my family and my wealth. O Allah, conceal my faults and calm my fears. O Allah, guard me from in front of me and behind me, from my right and my left, and from above me; and I seek refuge in Your greatness from being struck down from beneath me.'],
    s: src(AD, 5074, IM, 3871), n: 1
  };
  const alimGhayb = {
    t: ['اللَّهُمَّ عَالِمَ الغَيْبِ وَالشَّهَادَةِ، فَاطِرَ السَّمَاوَاتِ وَالأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي، وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ',
      'O Allah, Knower of the unseen and the seen, Creator of the heavens and the earth, Lord and Sovereign of all things, I bear witness that there is no god but You. I seek refuge in You from the evil of my own self and from the evil of Satan and his call to polytheism.'],
    s: src(T, 3392, AD, 5067), n: 1
  };
  const bismillahLadhi = {
    t: ['بِسْمِ اللهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الأَرْضِ وَلَا فِي السَّمَاءِ، وَهُوَ السَّمِيعُ العَلِيمُ',
      'In the name of Allah, with whose name nothing on earth or in heaven can cause harm, and He is the All-Hearing, the All-Knowing.'],
    s: src(AD, 5088, T, 3388), n: 3
  };
  const raditu = {
    t: ['رَضِيتُ بِاللهِ رَبًّا، وَبِالإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا',
      'I am pleased with Allah as my Lord, with Islam as my religion and with Muhammad ﷺ as my Prophet.'],
    s: src(AD, 5072, T, 3389), n: 3
  };
  const yaHayy = {
    t: ['يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
      'O Ever-Living, O Sustainer, in Your mercy I seek relief. Set right all my affairs and do not leave me to myself even for the blink of an eye.'],
    s: ['النسائي في السنن الكبرى، والحاكم — وحسّنه الألباني', 'Al-Nasa’i in al-Sunan al-Kubra, and al-Hakim; graded hasan by al-Albani'], n: 1
  };
  const hasbi = {
    t: ['حَسْبِيَ اللهُ لَا إِلَهَ إِلَّا هُوَ، عَلَيْهِ تَوَكَّلْتُ، وَهُوَ رَبُّ العَرْشِ العَظِيمِ',
      'Allah is sufficient for me; there is no god but He. In Him I put my trust, and He is the Lord of the Mighty Throne.'],
    s: ['سنن أبي داود (5081) موقوفاً على أبي الدرداء رضي الله عنه', 'Sunan Abi Dawud (5081), as a statement of Abu al-Darda’ (may Allah be pleased with him)'], n: 7
  };
  const afini = {
    t: ['اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ',
      'O Allah, grant me health in my body. O Allah, grant me health in my hearing. O Allah, grant me health in my sight. There is no god but You.'],
    s: src(AD, 5090), n: 3
  };
  const subhan100 = {
    t: ['سُبْحَانَ اللهِ وَبِحَمْدِهِ', 'Glory be to Allah and praise be to Him.'],
    s: src(M, 2692), n: 100
  };
  const tahlil = {
    t: ['لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ المُلْكُ وَلَهُ الحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
      'There is no god but Allah alone, with no partner. His is the dominion and His is the praise, and He is able to do all things.'],
    s: src(B, 3293, M, 2691), n: 100, note: ['مئة مرة في اليوم', 'One hundred times a day']
  };

  IC.AZKAR = [
    {
      id: 'morning', icon: 'sunrise', name: ['أذكار الصباح', 'Morning Adhkar'],
      hint: ['من بعد صلاة الفجر إلى طلوع الشمس، ويمتد وقتها إلى الضحى', 'After Fajr until sunrise, extending into the forenoon'],
      items: [
        Object.assign({}, kursi, { s: ['النسائي في عمل اليوم والليلة، والطبراني — وصححه الألباني', 'Al-Nasa’i in ‘Amal al-Yawm wal-Laylah, and al-Tabarani; graded sahih by al-Albani'] }),
        Object.assign({}, threeQuls, { s: src(AD, 5082, T, 3575) }),
        {
          t: ['أَصْبَحْنَا وَأَصْبَحَ المُلْكُ للهِ، وَالحَمْدُ للهِ، لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ المُلْكُ وَلَهُ الحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا اليَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا اليَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الكَسَلِ وَسُوءِ الكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي القَبْرِ',
            'We have entered the morning and the dominion belongs to Allah; praise be to Allah. There is no god but Allah alone, with no partner; His is the dominion and His is the praise, and He is able to do all things. My Lord, I ask You for the good of this day and the good of what follows it, and I seek refuge in You from the evil of this day and the evil of what follows it. My Lord, I seek refuge in You from laziness and the misery of old age. My Lord, I seek refuge in You from punishment in the Fire and punishment in the grave.'],
          s: src(M, 2723), n: 1
        },
        {
          t: ['اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ',
            'O Allah, by You we enter the morning and by You we enter the evening; by You we live and by You we die, and to You is the resurrection.'],
          s: src(T, 3391), n: 1
        },
        sayyid, afiyah, alimGhayb, bismillahLadhi, raditu, yaHayy, hasbi, afini,
        {
          t: ['أَصْبَحْنَا عَلَى فِطْرَةِ الإِسْلَامِ، وَعَلَى كَلِمَةِ الإِخْلَاصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ ﷺ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ المُشْرِكِينَ',
            'We have entered the morning upon the natural religion of Islam, the word of sincerity, the religion of our Prophet Muhammad ﷺ and the way of our father Ibrahim, upright and submitting, and he was not of the polytheists.'],
          s: ['مسند أحمد (15360)', 'Musnad Ahmad (15360)'], n: 1
        },
        {
          t: ['سُبْحَانَ اللهِ وَبِحَمْدِهِ: عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ',
            'Glory be to Allah and praise be to Him: by the number of His creation, by His own pleasure, by the weight of His Throne and by the ink of His words.'],
          s: src(M, 2726), n: 3
        },
        {
          t: ['اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
            'O Allah, I ask You for beneficial knowledge, good provision and accepted deeds.'],
          s: src(IM, 925), n: 1, note: ['بعد صلاة الفجر', 'After the Fajr prayer']
        },
        subhan100, tahlil
      ]
    },
    {
      id: 'evening', icon: 'sunset', name: ['أذكار المساء', 'Evening Adhkar'],
      hint: ['من بعد صلاة العصر إلى غروب الشمس، ويمتد وقتها إلى الليل', 'After ‘Asr until sunset, extending into the night'],
      items: [
        Object.assign({}, kursi, { s: ['النسائي في عمل اليوم والليلة، والطبراني — وصححه الألباني', 'Al-Nasa’i in ‘Amal al-Yawm wal-Laylah, and al-Tabarani; graded sahih by al-Albani'] }),
        Object.assign({}, threeQuls, { s: src(AD, 5082, T, 3575) }),
        {
          t: ['أَمْسَيْنَا وَأَمْسَى المُلْكُ للهِ، وَالحَمْدُ للهِ، لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ المُلْكُ وَلَهُ الحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الكَسَلِ وَسُوءِ الكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي القَبْرِ',
            'We have entered the evening and the dominion belongs to Allah; praise be to Allah. There is no god but Allah alone, with no partner; His is the dominion and His is the praise, and He is able to do all things. My Lord, I ask You for the good of this night and the good of what follows it, and I seek refuge in You from the evil of this night and the evil of what follows it. My Lord, I seek refuge in You from laziness and the misery of old age. My Lord, I seek refuge in You from punishment in the Fire and punishment in the grave.'],
          s: src(M, 2723), n: 1
        },
        {
          t: ['اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ المَصِيرُ',
            'O Allah, by You we enter the evening and by You we enter the morning; by You we live and by You we die, and to You is the final return.'],
          s: src(T, 3391), n: 1
        },
        sayyid, afiyah, alimGhayb, bismillahLadhi, raditu, yaHayy, hasbi, afini,
        {
          t: ['أَعُوذُ بِكَلِمَاتِ اللهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
            'I seek refuge in the perfect words of Allah from the evil of what He has created.'],
          s: src(M, 2709), n: 3
        },
        subhan100
      ]
    },
    {
      id: 'sleep', icon: 'moon', name: ['أذكار النوم', 'Before Sleep'],
      hint: ['تُقال عند الاضطجاع على الفراش', 'Said when lying down to sleep'],
      items: [
        { q: ['112:1-4', '113:1-5', '114:1-6'], n: 3, s: src(B, 5017), note: ['يجمع كفّيه وينفث فيهما ويقرأ، ثم يمسح بهما ما استطاع من جسده', 'Cup the hands, blow lightly into them and recite, then wipe over as much of the body as possible'] },
        { q: '2:255', n: 1, s: src(B, 2311), note: ['من قرأها لم يزل عليه من الله حافظ ولا يقربه شيطان حتى يصبح', 'Whoever recites it remains under Allah’s protection and no devil approaches him until morning'] },
        { q: '2:285-286', n: 1, s: src(B, 5009, M, 808), note: ['«من قرأ بالآيتين من آخر سورة البقرة في ليلة كفتاه»', '“Whoever recites the last two verses of al-Baqarah at night, they will suffice him.”'] },
        { t: ['بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', 'In Your name, O Allah, I die and I live.'], s: src(B, 6324), n: 1 },
        {
          t: ['بِاسْمِكَ رَبِّي وَضَعْتُ جَنْبِي، وَبِكَ أَرْفَعُهُ، إِنْ أَمْسَكْتَ نَفْسِي فَارْحَمْهَا، وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ',
            'In Your name, my Lord, I lay down my side, and by You I raise it. If You take my soul, have mercy on it; and if You release it, protect it as You protect Your righteous servants.'],
          s: src(B, 6320, M, 2714), n: 1
        },
        { t: ['اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ', 'O Allah, protect me from Your punishment on the day You resurrect Your servants.'], s: src(AD, 5045, T, 3398), n: 3 },
        { t: ['سُبْحَانَ اللهِ (٣٣)، الحَمْدُ للهِ (٣٣)، اللهُ أَكْبَرُ (٣٤)', 'Subhan Allah (33), al-hamdu lillah (33), Allahu akbar (34)'], s: src(B, 5362, M, 2727), n: 1 },
        {
          t: ['اللَّهُمَّ أَسْلَمْتُ نَفْسِي إِلَيْكَ، وَفَوَّضْتُ أَمْرِي إِلَيْكَ، وَوَجَّهْتُ وَجْهِي إِلَيْكَ، وَأَلْجَأْتُ ظَهْرِي إِلَيْكَ، رَغْبَةً وَرَهْبَةً إِلَيْكَ، لَا مَلْجَأَ وَلَا مَنْجَا مِنْكَ إِلَّا إِلَيْكَ، آمَنْتُ بِكِتَابِكَ الَّذِي أَنْزَلْتَ، وَبِنَبِيِّكَ الَّذِي أَرْسَلْتَ',
            'O Allah, I submit myself to You, entrust my affair to You, turn my face to You and rest my back upon You, in hope and in awe of You. There is no refuge and no escape from You except to You. I believe in Your Book which You revealed and in Your Prophet whom You sent.'],
          s: src(B, 6311, M, 2710), n: 1, note: ['يجعلها آخر ما يقول', 'Make these your last words before sleeping']
        }
      ]
    },
    {
      id: 'waking', icon: 'sun', name: ['أذكار الاستيقاظ', 'Upon Waking'],
      hint: ['تُقال عند الاستيقاظ من النوم', 'Said on waking from sleep'],
      items: [
        { t: ['الحَمْدُ للهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ', 'Praise be to Allah who gave us life after He caused us to die, and to Him is the resurrection.'], s: src(B, 6312), n: 1 },
        { t: ['الحَمْدُ للهِ الَّذِي عَافَانِي فِي جَسَدِي، وَرَدَّ عَلَيَّ رُوحِي، وَأَذِنَ لِي بِذِكْرِهِ', 'Praise be to Allah who gave me health in my body, returned my soul to me and permitted me to remember Him.'], s: src(T, 3401), n: 1 },
        {
          t: ['لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ المُلْكُ وَلَهُ الحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، الحَمْدُ للهِ، وَسُبْحَانَ اللهِ، وَلَا إِلَهَ إِلَّا اللهُ، وَاللهُ أَكْبَرُ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ. ثم يقول: اللَّهُمَّ اغْفِرْ لِي',
            'There is no god but Allah alone, with no partner. His is the dominion and His is the praise, and He is able to do all things. Praise be to Allah, glory be to Allah, there is no god but Allah, Allah is the Greatest, and there is no power or might except with Allah. Then say: O Allah, forgive me.'],
          s: src(B, 1154), n: 1, note: ['لمن استيقظ من الليل؛ فإن دعا استُجيب له', 'For one who wakes at night; if he then supplicates, he is answered']
        }
      ]
    },
    {
      id: 'afterprayer', icon: 'mosque', name: ['أذكار بعد الصلاة', 'After Prayer'],
      hint: ['تُقال بعد السلام من الصلاة المفروضة', 'Said after completing the obligatory prayer'],
      items: [
        { t: ['أَسْتَغْفِرُ اللهَ (ثلاثاً)، اللَّهُمَّ أَنْتَ السَّلَامُ، وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الجَلَالِ وَالإِكْرَامِ', 'I seek Allah’s forgiveness (three times). O Allah, You are Peace and from You comes peace. Blessed are You, O Possessor of majesty and honour.'], s: src(M, 591), n: 1 },
        {
          t: ['لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ المُلْكُ وَلَهُ الحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الجَدِّ مِنْكَ الجَدُّ',
            'There is no god but Allah alone, with no partner. His is the dominion and His is the praise, and He is able to do all things. O Allah, none can withhold what You give and none can give what You withhold, and the fortune of the fortunate avails nothing against You.'],
          s: src(B, 844, M, 593), n: 1
        },
        {
          t: ['سُبْحَانَ اللهِ (٣٣)، الحَمْدُ للهِ (٣٣)، اللهُ أَكْبَرُ (٣٣)، وتمام المئة: لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ المُلْكُ وَلَهُ الحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
            'Subhan Allah (33), al-hamdu lillah (33), Allahu akbar (33), and to complete one hundred: There is no god but Allah alone, with no partner. His is the dominion and His is the praise, and He is able to do all things.'],
          s: src(M, 597), n: 1
        },
        { q: '2:255', n: 1, s: ['النسائي في السنن الكبرى — وصححه الألباني', 'Al-Nasa’i in al-Sunan al-Kubra; graded sahih by al-Albani'] },
        { q: ['112:1-4', '113:1-5', '114:1-6'], n: 1, s: src(AD, 1523) },
        { t: ['اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ', 'O Allah, help me to remember You, to thank You and to worship You well.'], s: src(AD, 1522), n: 1 },
        {
          t: ['لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ المُلْكُ وَلَهُ الحَمْدُ، يُحْيِي وَيُمِيتُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
            'There is no god but Allah alone, with no partner. His is the dominion and His is the praise; He gives life and causes death, and He is able to do all things.'],
          s: src(T, 3474), n: 10, note: ['بعد صلاتي الفجر والمغرب', 'After the Fajr and Maghrib prayers']
        }
      ]
    },
    {
      id: 'home', icon: 'home', name: ['دخول وخروج المنزل', 'Entering & Leaving Home'],
      hint: ['أذكار الخروج من المنزل والدخول إليه', 'For leaving and entering the home'],
      items: [
        {
          t: ['بِسْمِ اللهِ، تَوَكَّلْتُ عَلَى اللهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ',
            'In the name of Allah; I place my trust in Allah, and there is no power or might except with Allah.'],
          s: src(AD, 5095, T, 3426), n: 1, note: ['عند الخروج من المنزل', 'When leaving home']
        },
        {
          t: ['اللَّهُمَّ إِنِّي أَعُوذُ بِكَ أَنْ أَضِلَّ أَوْ أُضَلَّ، أَوْ أَزِلَّ أَوْ أُزَلَّ، أَوْ أَظْلِمَ أَوْ أُظْلَمَ، أَوْ أَجْهَلَ أَوْ يُجْهَلَ عَلَيَّ',
            'O Allah, I seek refuge in You from going astray or being led astray, from slipping or being made to slip, from wronging or being wronged, and from acting ignorantly or being treated ignorantly.'],
          s: src(AD, 5094), n: 1, note: ['عند الخروج من المنزل', 'When leaving home']
        },
        {
          t: ['بِسْمِ اللهِ', 'In the name of Allah.'],
          s: src(M, 2018), n: 1,
          note: ['عند دخول المنزل: «إذا دخل الرجلُ بيتَه فذكر اللهَ عند دخوله وعند طعامه، قال الشيطان: لا مبيتَ لكم ولا عشاء»', 'When entering home: “When a man enters his house and mentions Allah on entering and on eating, Satan says: there is no lodging for you and no supper.”']
        },
        {
          t: ['السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللهِ وَبَرَكَاتُهُ', 'Peace be upon you, and the mercy of Allah and His blessings.'],
          s: ['السلام على أهل البيت عند الدخول — سورة النور: 61', 'Greeting the household on entering — Surat al-Nur 24:61'], n: 1
        }
      ]
    },
    {
      id: 'qurandua', group: 'dua', icon: 'book', name: ['أدعية من القرآن الكريم', 'Supplications from the Qur’an'],
      hint: ['آيات الدعاء بنصّها من المصحف', 'Verses of supplication, quoted from the mushaf'],
      items: ['2:201', '2:286', '3:8', '3:16', '3:53', '3:147', '3:193-194', '7:23', '2:127-128', '2:250', '10:85-86', '14:40-41', '17:24', '17:80', '18:10', '20:25-28', '20:114',
        '21:83', '21:87', '21:89', '23:97-98', '23:109', '23:118', '25:65', '25:74', '26:83-85', '27:19', '28:16', '28:24', '46:15', '59:10', '71:28'].map(r => ({ q: r, n: 1, ref: true }))
    },
    {
      id: 'sunnahdua', group: 'dua', icon: 'heart', name: ['أدعية من السنة النبوية', 'Supplications from the Sunnah'],
      hint: ['أدعية جامعة ثابتة عن النبي ﷺ', 'Comprehensive supplications authentically reported from the Prophet ﷺ'],
      items: [
        { t: ['اللَّهُمَّ رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً، وَفِي الآخِرَةِ حَسَنَةً، وَقِنَا عَذَابَ النَّارِ', 'O Allah, our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.'], s: src(B, 6389, M, 2690), n: 1, note: ['كان أكثر دعاء النبي ﷺ', 'The most frequent supplication of the Prophet ﷺ'] },
        { t: ['اللَّهُمَّ إِنِّي أَسْأَلُكَ الهُدَى وَالتُّقَى، وَالعَفَافَ وَالغِنَى', 'O Allah, I ask You for guidance, piety, chastity and self-sufficiency.'], s: src(M, 2721), n: 1 },
        {
          t: ['اللَّهُمَّ أَصْلِحْ لِي دِينِي الَّذِي هُوَ عِصْمَةُ أَمْرِي، وَأَصْلِحْ لِي دُنْيَايَ الَّتِي فِيهَا مَعَاشِي، وَأَصْلِحْ لِي آخِرَتِي الَّتِي فِيهَا مَعَادِي، وَاجْعَلِ الحَيَاةَ زِيَادَةً لِي فِي كُلِّ خَيْرٍ، وَاجْعَلِ المَوْتَ رَاحَةً لِي مِنْ كُلِّ شَرٍّ',
            'O Allah, set right my religion, which is the safeguard of my affairs; set right my worldly life, in which is my livelihood; and set right my Hereafter, to which is my return. Make life an increase for me in every good, and make death a relief for me from every evil.'],
          s: src(M, 2720), n: 1
        },
        {
          t: ['اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الهَمِّ وَالحَزَنِ، وَالعَجْزِ وَالكَسَلِ، وَالبُخْلِ وَالجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ',
            'O Allah, I seek refuge in You from worry and grief, from incapacity and laziness, from miserliness and cowardice, and from the burden of debt and being overpowered by men.'],
          s: src(B, 6369), n: 1
        },
        { t: ['يَا مُقَلِّبَ القُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ', 'O Turner of hearts, keep my heart firm upon Your religion.'], s: src(T, 2140), n: 1 },
        { t: ['اللَّهُمَّ مُصَرِّفَ القُلُوبِ صَرِّفْ قُلُوبَنَا عَلَى طَاعَتِكَ', 'O Allah, Director of hearts, direct our hearts to Your obedience.'], s: src(M, 2654), n: 1 },
        {
          t: ['اللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي ظُلْمًا كَثِيرًا، وَلَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ، فَاغْفِرْ لِي مَغْفِرَةً مِنْ عِنْدِكَ، وَارْحَمْنِي، إِنَّكَ أَنْتَ الغَفُورُ الرَّحِيمُ',
            'O Allah, I have greatly wronged myself, and none forgives sins but You; so grant me forgiveness from Yourself and have mercy on me. You are the Forgiving, the Merciful.'],
          s: src(B, 834, M, 2705), n: 1
        },
        {
          t: ['اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ زَوَالِ نِعْمَتِكَ، وَتَحَوُّلِ عَافِيَتِكَ، وَفُجَاءَةِ نِقْمَتِكَ، وَجَمِيعِ سَخَطِكَ',
            'O Allah, I seek refuge in You from the loss of Your favour, the change of the well-being You granted, the suddenness of Your punishment and all that displeases You.'],
          s: src(M, 2739), n: 1
        },
        { t: ['اللَّهُمَّ اغْفِرْ لِي ذَنْبِي كُلَّهُ، دِقَّهُ وَجِلَّهُ، وَأَوَّلَهُ وَآخِرَهُ، وَعَلَانِيَتَهُ وَسِرَّهُ', 'O Allah, forgive me all my sins: the small and the great, the first and the last, the open and the hidden.'], s: src(M, 483), n: 1 },
        {
          t: ['اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عِلْمٍ لَا يَنْفَعُ، وَمِنْ قَلْبٍ لَا يَخْشَعُ، وَمِنْ نَفْسٍ لَا تَشْبَعُ، وَمِنْ دَعْوَةٍ لَا يُسْتَجَابُ لَهَا',
            'O Allah, I seek refuge in You from knowledge that does not benefit, a heart that is not humble, a soul that is never satisfied and a supplication that is not answered.'],
          s: src(M, 2722), n: 1
        },
        {
          t: ['لَا إِلَهَ إِلَّا اللهُ العَظِيمُ الحَلِيمُ، لَا إِلَهَ إِلَّا اللهُ رَبُّ العَرْشِ العَظِيمِ، لَا إِلَهَ إِلَّا اللهُ رَبُّ السَّمَاوَاتِ وَرَبُّ الأَرْضِ وَرَبُّ العَرْشِ الكَرِيمِ',
            'There is no god but Allah, the Mighty, the Forbearing. There is no god but Allah, Lord of the Mighty Throne. There is no god but Allah, Lord of the heavens, Lord of the earth and Lord of the Noble Throne.'],
          s: src(B, 6346, M, 2730), n: 1, note: ['دعاء الكرب', 'Supplication in distress']
        },
        { t: ['اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ العَفْوَ فَاعْفُ عَنِّي', 'O Allah, You are Pardoning and love to pardon, so pardon me.'], s: src(T, 3513), n: 1 },
        { t: ['اللَّهُمَّ إِنِّي أَسْأَلُكَ الجَنَّةَ، وَأَعُوذُ بِكَ مِنَ النَّارِ', 'O Allah, I ask You for Paradise and I seek refuge in You from the Fire.'], s: src(AD, 792), n: 1 }
      ]
    }    ,
    {
      id: 'dailydua', group: 'dua', icon: 'sun', name: ['أدعية اليوم والليلة', 'Everyday Supplications'],
      hint: ['الوضوء، المسجد، الأذان، الطعام، اللباس وغيرها', 'Wudu, the mosque, the adhan, food, clothing and more'],
      items: [
        { t: ['أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ', 'I bear witness that there is no god but Allah alone, with no partner, and I bear witness that Muhammad is His servant and Messenger.'], s: src(M, 234), n: 1, note: ['بعد الوضوء', 'After wudu'] },
        { t: ['اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ', 'O Allah, open for me the gates of Your mercy.'], s: src(M, 713), n: 1, note: ['عند دخول المسجد', 'On entering the mosque'] },
        { t: ['اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ', 'O Allah, I ask You of Your bounty.'], s: src(M, 713), n: 1, note: ['عند الخروج من المسجد', 'On leaving the mosque'] },
        { t: ['اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ القَائِمَةِ، آتِ مُحَمَّدًا الوَسِيلَةَ وَالفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ', 'O Allah, Lord of this perfect call and of the prayer about to be established, grant Muhammad the means of nearness and excellence, and raise him to the praised station You have promised him.'], s: src(B, 614), n: 1, note: ['بعد الأذان', 'After the adhan'] },
        { t: ['بِسْمِ اللهِ', 'In the name of Allah.'], s: src(B, 5376, M, 2022), n: 1, note: ['قبل الطعام', 'Before eating'] },
        { t: ['الحَمْدُ للهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ', 'Praise be to Allah who fed me this and provided it for me without any power or strength of my own.'], s: src(AD, 4023, T, 3458), n: 1, note: ['بعد الطعام', 'After eating'] },
        { t: ['الحَمْدُ للهِ الَّذِي كَسَانِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ', 'Praise be to Allah who clothed me with this and provided it for me without any power or strength of my own.'], s: src(AD, 4023), n: 1, note: ['عند لبس الثوب', 'When getting dressed'] },
        { t: ['اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الخُبُثِ وَالخَبَائِثِ', 'O Allah, I seek refuge in You from the male and female devils.'], s: src(B, 142, M, 375), n: 1, note: ['عند دخول الخلاء', 'On entering the toilet'] },
        { t: ['غُفْرَانَكَ', 'I ask Your forgiveness.'], s: src(AD, 30, T, 7), n: 1, note: ['عند الخروج من الخلاء', 'On leaving the toilet'] },
        { t: ['الحَمْدُ للهِ — ويُقال له: يَرْحَمُكَ اللهُ — فيردّ: يَهْدِيكُمُ اللهُ وَيُصْلِحُ بَالَكُمْ', 'Praise be to Allah. — He is told: May Allah have mercy on you. — He replies: May Allah guide you and set your affairs right.'], s: src(B, 6224), n: 1, note: ['عند العطاس', 'When sneezing'] },
        { t: ['جَزَاكَ اللهُ خَيْرًا', 'May Allah reward you with good.'], s: src(T, 2035), n: 1, note: ['لمن صنع إليك معروفاً', 'To one who does you a favour'] },
        { t: ['سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ', 'Glory and praise be to You, O Allah. I bear witness that there is no god but You. I seek Your forgiveness and repent to You.'], s: src(T, 3433), n: 1, note: ['كفارة المجلس', 'At the end of a gathering'] }
      ]
    },
    {
      id: 'hardship', group: 'dua', icon: 'heart', name: ['أدعية الهم والكرب', 'Worry and Distress'],
      hint: ['عند الحزن والضيق والدَّين والمصيبة', 'For grief, hardship, debt and calamity'],
      items: [
        { t: ['اللَّهُمَّ إِنِّي عَبْدُكَ، ابْنُ عَبْدِكَ، ابْنُ أَمَتِكَ، نَاصِيَتِي بِيَدِكَ، مَاضٍ فِيَّ حُكْمُكَ، عَدْلٌ فِيَّ قَضَاؤُكَ، أَسْأَلُكَ بِكُلِّ اسْمٍ هُوَ لَكَ، سَمَّيْتَ بِهِ نَفْسَكَ، أَوْ أَنْزَلْتَهُ فِي كِتَابِكَ، أَوْ عَلَّمْتَهُ أَحَدًا مِنْ خَلْقِكَ، أَوِ اسْتَأْثَرْتَ بِهِ فِي عِلْمِ الغَيْبِ عِنْدَكَ، أَنْ تَجْعَلَ القُرْآنَ رَبِيعَ قَلْبِي، وَنُورَ صَدْرِي، وَجَلَاءَ حُزْنِي، وَذَهَابَ هَمِّي', 'O Allah, I am Your servant, son of Your servant, son of Your maidservant. My forelock is in Your hand, Your command over me is ever executed and Your decree over me is just. I ask You by every name that is Yours, by which You named Yourself, or revealed in Your Book, or taught to any of Your creation, or kept with Yourself in the knowledge of the unseen, to make the Qur’an the spring of my heart, the light of my chest, the departure of my sorrow and the release of my worry.'], s: ['مسند أحمد (3712)، وصححه الألباني', 'Musnad Ahmad (3712); graded sahih by al-Albani'], n: 1, note: ['دعاء الهم والحزن', 'For worry and grief'] },
        { t: ['اللَّهُمَّ رَحْمَتَكَ أَرْجُو، فَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ، وَأَصْلِحْ لِي شَأْنِي كُلَّهُ، لَا إِلَهَ إِلَّا أَنْتَ', 'O Allah, it is Your mercy I hope for, so do not leave me to myself even for the blink of an eye, and set right all my affairs. There is no god but You.'], s: src(AD, 5090), n: 1, note: ['دعاء المكروب', 'Supplication of the distressed'] },
        { t: ['لَا إِلَهَ إِلَّا اللهُ العَظِيمُ الحَلِيمُ، لَا إِلَهَ إِلَّا اللهُ رَبُّ العَرْشِ العَظِيمِ، لَا إِلَهَ إِلَّا اللهُ رَبُّ السَّمَاوَاتِ وَرَبُّ الأَرْضِ وَرَبُّ العَرْشِ الكَرِيمِ', 'There is no god but Allah, the Mighty, the Forbearing. There is no god but Allah, Lord of the Mighty Throne. There is no god but Allah, Lord of the heavens, Lord of the earth and Lord of the Noble Throne.'], s: src(B, 6346, M, 2730), n: 1, note: ['دعاء الكرب', 'In distress'] },
        { q: '21:87', n: 1, ref: true },
        { t: ['اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ، وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ', 'O Allah, suffice me with what You have made lawful against what You have made unlawful, and enrich me by Your bounty beyond need of anyone but You.'], s: src(T, 3563), n: 1, note: ['دعاء قضاء الدَّين', 'For settling a debt'] },
        { t: ['إِنَّا للهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ، اللَّهُمَّ أْجُرْنِي فِي مُصِيبَتِي، وَأَخْلِفْ لِي خَيْرًا مِنْهَا', 'To Allah we belong and to Him we return. O Allah, reward me in my calamity and replace it for me with something better.'], s: src(M, 918), n: 1, note: ['عند المصيبة', 'When calamity strikes'] },
        { t: ['أَعُوذُ بِاللهِ مِنَ الشَّيْطَانِ الرَّجِيمِ', 'I seek refuge in Allah from Satan, the accursed.'], s: src(B, 3282, M, 2610), n: 1, note: ['عند الغضب', 'When angry'] }
      ]
    },
    {
      id: 'sickdua', group: 'dua', icon: 'shield', name: ['أدعية المرض والشفاء', 'Illness and Healing'],
      hint: ['للمريض ولمن يزوره', 'For the sick and for those who visit them'],
      items: [
        { t: ['اللَّهُمَّ رَبَّ النَّاسِ، أَذْهِبِ البَاسَ، اشْفِ أَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا', 'O Allah, Lord of mankind, remove the harm and heal, for You are the Healer. There is no healing but Your healing, a healing that leaves no illness behind.'], s: src(B, 5743, M, 2191), n: 1, note: ['الدعاء للمريض', 'For the sick'] },
        { t: ['أَسْأَلُ اللهَ العَظِيمَ، رَبَّ العَرْشِ العَظِيمِ، أَنْ يَشْفِيَكَ', 'I ask Allah the Mighty, Lord of the Mighty Throne, to heal you.'], s: src(AD, 3106, T, 2083), n: 7, note: ['عند عيادة المريض', 'When visiting the sick'] },
        { t: ['لَا بَأْسَ، طَهُورٌ إِنْ شَاءَ اللهُ', 'No harm; it is a purification, if Allah wills.'], s: src(B, 3616), n: 1, note: ['يُقال للمريض', 'Said to the sick'] },
        { t: ['بِسْمِ اللهِ (ثلاثاً)، ثم: أَعُوذُ بِاللهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ (سبعاً)', 'In the name of Allah (three times), then: I seek refuge in Allah and His power from the evil of what I feel and fear (seven times).'], s: src(M, 2202), n: 1, note: ['يضع يده على موضع الألم', 'Place your hand on the place of pain'] },
        { q: '21:83', n: 1, ref: true }
      ]
    },
    {
      id: 'traveldua', group: 'dua', icon: 'compass', name: ['السفر والاستخارة', 'Travel and Istikharah'],
      hint: ['دعاء السفر ودعاء الاستخارة', 'The travel supplication and the prayer for guidance'],
      items: [
        { t: ['اللهُ أَكْبَرُ، اللهُ أَكْبَرُ، اللهُ أَكْبَرُ، سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ، اللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هَذَا البِرَّ وَالتَّقْوَى، وَمِنَ العَمَلِ مَا تَرْضَى، اللَّهُمَّ هَوِّنْ عَلَيْنَا سَفَرَنَا هَذَا وَاطْوِ عَنَّا بُعْدَهُ، اللَّهُمَّ أَنْتَ الصَّاحِبُ فِي السَّفَرِ، وَالخَلِيفَةُ فِي الأَهْلِ، اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ وَعْثَاءِ السَّفَرِ، وَكَآبَةِ المَنْظَرِ، وَسُوءِ المُنْقَلَبِ فِي المَالِ وَالأَهْلِ', 'Allah is the Greatest (three times). Glory be to Him who subjected this to us, for we could not have done it ourselves, and to our Lord we shall return. O Allah, we ask You on this journey for righteousness and piety, and for deeds that please You. O Allah, make this journey easy for us and shorten its distance. O Allah, You are the Companion on the journey and the Guardian of the family. O Allah, I seek refuge in You from the hardship of travel, from a distressing sight and from an evil return in wealth and family.'], s: src(M, 1342), n: 1, note: ['دعاء السفر', 'When setting out on a journey'] },
        { t: ['اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ العَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ، وَتَعْلَمُ وَلَا أَعْلَمُ، وَأَنْتَ عَلَّامُ الغُيُوبِ، اللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الأَمْرَ خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثُمَّ بَارِكْ لِي فِيهِ، وَإِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الأَمْرَ شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاصْرِفْهُ عَنِّي وَاصْرِفْنِي عَنْهُ، وَاقْدُرْ لِيَ الخَيْرَ حَيْثُ كَانَ ثُمَّ أَرْضِنِي بِهِ', 'O Allah, I seek Your guidance by Your knowledge and I seek ability by Your power, and I ask You of Your great bounty; for You have power and I have none, You know and I do not, and You are the Knower of the unseen. O Allah, if You know that this matter is good for me in my religion, my livelihood and the outcome of my affairs, then decree it for me, make it easy for me and bless it for me. And if You know that this matter is bad for me in my religion, my livelihood and the outcome of my affairs, then turn it away from me and turn me away from it, and decree for me what is good wherever it may be, then make me content with it.'], s: src(B, 1162), n: 1, note: ['دعاء الاستخارة — بعد صلاة ركعتين من غير الفريضة، ويسمّي حاجته عند «هذا الأمر»', 'Istikharah — after two voluntary rak‘ahs; name your matter at “this matter”'] }
      ]
    },
    {
      id: 'weatherdua', group: 'dua', icon: 'globe', name: ['المطر والريح', 'Rain and Wind'],
      hint: ['عند نزول المطر وهبوب الريح', 'When rain falls and wind blows'],
      items: [
        { t: ['اللَّهُمَّ صَيِّبًا نَافِعًا', 'O Allah, make it a beneficial rain.'], s: src(B, 1032), n: 1, note: ['عند نزول المطر', 'When it rains'] },
        { t: ['مُطِرْنَا بِفَضْلِ اللهِ وَرَحْمَتِهِ', 'We have been given rain by the bounty and mercy of Allah.'], s: src(B, 846, M, 71), n: 1, note: ['بعد نزول المطر', 'After rain'] },
        { t: ['اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَهَا، وَخَيْرَ مَا فِيهَا، وَخَيْرَ مَا أُرْسِلَتْ بِهِ، وَأَعُوذُ بِكَ مِنْ شَرِّهَا، وَشَرِّ مَا فِيهَا، وَشَرِّ مَا أُرْسِلَتْ بِهِ', 'O Allah, I ask You for its good, the good within it and the good it was sent with; and I seek refuge in You from its evil, the evil within it and the evil it was sent with.'], s: src(M, 899), n: 1, note: ['عند هبوب الريح', 'When the wind blows'] }
      ]
    },
    {
      id: 'occasiondua', group: 'dua', icon: 'user', name: ['الزواج والعزاء', 'Marriage and Condolence'],
      hint: ['التهنئة بالزواج والدعاء للميت', 'Congratulating newlyweds and praying for the deceased'],
      items: [
        { t: ['بَارَكَ اللهُ لَكَ، وَبَارَكَ عَلَيْكَ، وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ', 'May Allah bless you, shower His blessings upon you and unite you both in goodness.'], s: src(AD, 2130, T, 1091), n: 1, note: ['للمتزوج', 'To the newly married'] },
        { t: ['اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ، وَعَافِهِ وَاعْفُ عَنْهُ، وَأَكْرِمْ نُزُلَهُ، وَوَسِّعْ مُدْخَلَهُ، وَاغْسِلْهُ بِالمَاءِ وَالثَّلْجِ وَالبَرَدِ، وَنَقِّهِ مِنَ الخَطَايَا كَمَا نَقَّيْتَ الثَّوْبَ الأَبْيَضَ مِنَ الدَّنَسِ', 'O Allah, forgive him and have mercy on him, grant him well-being and pardon him, honour his arrival and widen his entrance, wash him with water, snow and hail, and cleanse him of sins as a white garment is cleansed of dirt.'], s: ['من دعاء صلاة الجنازة — صحيح مسلم (963)', 'From the funeral prayer supplication — Sahih Muslim (963)'], n: 1, note: ['الدعاء للميت', 'For the deceased'] },
        { q: '59:10', n: 1, ref: true },
        { q: '71:28', n: 1, ref: true }
      ]
    }
  ];

  IC.RAMADAN_DUAS = [
    { t: ['اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِاليُمْنِ وَالإِيمَانِ، وَالسَّلَامَةِ وَالإِسْلَامِ، رَبِّي وَرَبُّكَ اللهُ', 'O Allah, bring this crescent upon us with blessing and faith, safety and Islam. My Lord and your Lord is Allah.'], s: src(T, 3451), n: 1, note: ['عند رؤية الهلال', 'On sighting the crescent'] },
    { t: ['ذَهَبَ الظَّمَأُ، وَابْتَلَّتِ العُرُوقُ، وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللهُ', 'The thirst is gone, the veins are moistened and the reward is assured, if Allah wills.'], s: src(AD, 2357), n: 1, note: ['عند الإفطار', 'On breaking the fast'] },
    { t: ['إِنِّي صَائِمٌ، إِنِّي صَائِمٌ', 'I am fasting, I am fasting.'], s: src(B, 1894, M, 1151), n: 1, note: ['إذا سابّه أحد أو قاتله وهو صائم', 'If someone insults or fights you while you are fasting'] },
    { t: ['أَفْطَرَ عِنْدَكُمُ الصَّائِمُونَ، وَأَكَلَ طَعَامَكُمُ الأَبْرَارُ، وَصَلَّتْ عَلَيْكُمُ المَلَائِكَةُ', 'May those who fast break their fast with you, may the righteous eat your food, and may the angels send blessings upon you.'], s: src(AD, 3854), n: 1, note: ['الدعاء لمن أفطرتَ عنده', 'For the host who provided your iftar'] },
    { t: ['اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ العَفْوَ فَاعْفُ عَنِّي', 'O Allah, You are Pardoning and love to pardon, so pardon me.'], s: src(T, 3513), n: 1, note: ['في ليلة القدر والعشر الأواخر', 'On Laylat al-Qadr and the last ten nights'] },
    { q: '2:186', n: 1, ref: true },
    { q: '2:201', n: 1, ref: true }
  ];

  IC.TASBIH = [
    ['سُبْحَانَ اللهِ', 'Subhan Allah'], ['الحَمْدُ للهِ', 'Al-hamdu lillah'], ['اللهُ أَكْبَرُ', 'Allahu akbar'], ['لَا إِلَهَ إِلَّا اللهُ', 'La ilaha illa Allah'],
    ['سُبْحَانَ اللهِ وَبِحَمْدِهِ', 'Subhan Allahi wa bihamdih'], ['سُبْحَانَ اللهِ وَبِحَمْدِهِ، سُبْحَانَ اللهِ العَظِيمِ', 'Subhan Allahi wa bihamdih, subhan Allahi al-‘Azim'],
    ['أَسْتَغْفِرُ اللهَ وَأَتُوبُ إِلَيْهِ', 'Astaghfirullaha wa atubu ilayh'], ['لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ', 'La hawla wa la quwwata illa billah'],
    ['اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', 'Allahumma salli wa sallim ‘ala nabiyyina Muhammad']
  ];

  /* Daily reminder shown on the home screen (rotates by day) */
  IC.DAILY = [
    { t: ['«كلمتانِ خفيفتانِ على اللسان، ثقيلتانِ في الميزان، حبيبتانِ إلى الرحمن: سبحانَ اللهِ وبحمدِه، سبحانَ اللهِ العظيم»', '“Two phrases are light on the tongue, heavy on the Scale and beloved to the Most Merciful: Subhan Allahi wa bihamdih, Subhan Allahi al-‘Azim.”'], s: src(B, 6406, M, 2694) },
    { q: '13:28' },
    { t: ['«أحبُّ الأعمالِ إلى اللهِ أدومُها وإن قلَّ»', '“The deeds most beloved to Allah are the most consistent, even if small.”'], s: src(B, 6464, M, 783) },
    { q: '2:152' },
    { t: ['«من سلكَ طريقاً يلتمسُ فيه علماً سهَّلَ اللهُ له به طريقاً إلى الجنة»', '“Whoever travels a path seeking knowledge, Allah makes easy for him a path to Paradise.”'], s: src(M, 2699) },
    { t: ['«إنما الأعمالُ بالنيات، وإنما لكلِّ امرئٍ ما نوى»', '“Actions are only by intentions, and each person will have only what he intended.”'], s: src(B, 1, M, 1907) },
    { q: '94:5-6' },
    { t: ['«لا يؤمنُ أحدُكم حتى يحبَّ لأخيه ما يحبُّ لنفسِه»', '“None of you truly believes until he loves for his brother what he loves for himself.”'], s: src(B, 13, M, 45) },
    { t: ['«من كان يؤمنُ باللهِ واليومِ الآخرِ فليقلْ خيراً أو ليصمت»', '“Whoever believes in Allah and the Last Day, let him speak good or remain silent.”'], s: src(B, 6018, M, 47) },
    { q: '14:7' },
    { t: ['«الطُّهورُ شطرُ الإيمان، والحمدُ للهِ تملأُ الميزان»', '“Purity is half of faith, and al-hamdu lillah fills the Scale.”'], s: src(M, 223) },
    { t: ['«اتقِ اللهَ حيثما كنت، وأتبعِ السيئةَ الحسنةَ تمحُها، وخالقِ الناسَ بخُلُقٍ حسن»', '“Be mindful of Allah wherever you are, follow a bad deed with a good one to erase it, and treat people with good character.”'], s: src(T, 1987) },
    { q: '33:41-42' },
    { t: ['«خيرُكم من تعلَّمَ القرآنَ وعلَّمَه»', '“The best of you are those who learn the Qur’an and teach it.”'], s: src(B, 5027) },
    { t: ['«الكلمةُ الطيبةُ صدقة»', '“A good word is charity.”'], s: src(B, 2989, M, 1009) },
    { q: '40:60' },
    { t: ['«لا تحقرنَّ من المعروفِ شيئاً، ولو أن تلقى أخاك بوجهٍ طَلْق»', '“Do not belittle any good deed, even meeting your brother with a cheerful face.”'], s: src(M, 2626) },
    { t: ['«من صلّى عليَّ صلاةً صلّى اللهُ عليه بها عشراً»', '“Whoever sends one blessing upon me, Allah sends ten blessings upon him.”'], s: src(M, 408) },
    { q: '2:186' },
    { t: ['«أقربُ ما يكونُ العبدُ من ربِّه وهو ساجد، فأكثروا الدعاء»', '“The closest a servant is to his Lord is while prostrating, so supplicate much.”'], s: src(M, 482) },
    { t: ['«المسلمُ من سلِمَ المسلمون من لسانِه ويدِه»', '“The Muslim is the one from whose tongue and hand other Muslims are safe.”'], s: src(B, 10, M, 40) },
    { q: '39:53' },
    { t: ['«ما نقصتْ صدقةٌ من مال»', '“Charity does not decrease wealth.”'], s: src(M, 2588) },
    { t: ['«تبسُّمُك في وجهِ أخيك لك صدقة»', '“Your smile in the face of your brother is charity for you.”'], s: src(T, 1956) },
    { q: '16:97' },
    { t: ['«لا حولَ ولا قوةَ إلا بالله كنزٌ من كنوزِ الجنة»', '“La hawla wa la quwwata illa billah is one of the treasures of Paradise.”'], s: src(B, 6384, M, 2704) },
    { t: ['«من قال: سبحانَ اللهِ وبحمدِه، في يومٍ مئةَ مرةٍ، حُطَّت خطاياه وإن كانت مثلَ زبدِ البحر»', '“Whoever says Subhan Allahi wa bihamdih one hundred times a day, his sins are removed even if they are like the foam of the sea.”'], s: src(B, 6405, M, 2691) },
    { q: '29:45' },
    { t: ['«الدينُ النصيحة»', '“The religion is sincere advice.”'], s: src(M, 55) }
  ];

  /* Resolve an item to display text */
  IC.ayahRefLabel = function (ref) {
    const [s, v] = ref.split(':');
    const nm = IC.SURAH_NAMES[s];
    return IC.L('سورة ' + nm[0] + '، الآية ' + IC.N(v.replace('-', '–')), 'Surat ' + nm[1] + ' ' + s + ':' + v.replace('-', '–'));
  };
  IC.itemText = function (it) {
    if (it.q) {
      const refs = Array.isArray(it.q) ? it.q : [it.q];
      return {
        quran: true,
        ar: refs.map(r => (refs.length > 1 ? '﴿ ' + IC.SURAH_NAMES[r.split(':')[0]][0] + ' ﴾ ' : '') + IC.AYAT[r]).join('\n'),
        en: refs.map(r => IC.AYAT_EN[r]).join('\n'),
        ref: refs.map(IC.ayahRefLabel).join(IC.L('، ', '; '))
      };
    }
    return { ar: it.t[0], en: it.t[1] };
  };
  /* Extended dua library (2.1.0): extra categories from data-duas-extra.js */
  if (Array.isArray(window.DUAS_EXTRA)) {
    for (const cat of window.DUAS_EXTRA) {
      if (cat && cat.id && !IC.AZKAR.some(c => c.id === cat.id)) IC.AZKAR.push(cat);
    }
  }
})(window.IC);
