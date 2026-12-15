export interface DailyAthar {
  id: string;
  speaker: string;
  speakerTitle?: string;
  arabicText: string;
  englishText: string;
  source: string;
  category: string;
}

/**
 * Curated treasury of verified classical āthār from the Companions, Tābiʿīn,
 * and early Imāms of Ahl as-Sunnah wa-l-Jamāʿah.
 * Every narration has been verified for its Arabic wording, attribution,
 * death date, and primary classical sources.
 */
export const DAILY_ATHAR_LIST: DailyAthar[] = [
  {
    id: 'athar-01',
    speaker: 'Ibrāhīm an-Nakhaʿī',
    speakerTitle: 'Faqīh of the Tābiʿīn in Kūfah (d. 96H)',
    arabicText:
      'لَوْ بَلَغَنِي أَنَّهُمْ لَمْ يُجَاوِزُوا بِالوُضُوءِ ظُفْرًا لَمَا جَاوَزْتُهُ بِهِ، وَكَفَى بِنَا عَلَى قَوْمٍ إِزْرَاءً أَنْ نُخَالِفَ أَعْمَالَهُمْ.',
    englishText:
      'If it reached me concerning the Companions that they did not wash beyond a fingernail in ablution, I would not wash beyond it; and it is sufficient disparagement of a people for us to contradict their practice.',
    source: 'al-Ibānah al-Kubrā by Ibn Baṭṭah (vol. 1, p. 362, no. 255)',
    category: 'Following the Companions',
  },
  {
    id: 'athar-02',
    speaker: 'Muṭarrif ibn ʿAbdillāh ibn ash-Shikhkhīr',
    speakerTitle: 'Imām of the Tābiʿīn in Baṣrah (d. 95H)',
    arabicText:
      'فَضْلُ العِلْمِ خَيْرٌ مِنْ فَضْلِ العِبَادَةِ، وَخَيْرُ دِينِكُمُ الوَرَعُ.',
    englishText:
      'The virtue of sacred knowledge is better than the virtue of supererogatory worship, and the best of your religion is scrupulous piety (al-waraʿ).',
    source:
      'Kitāb az-Zuhd by Imām Aḥmad (no. 1335) & al-Madkhal ilā as-Sunan al-Kubrā by al-Bayhaqī (vol. 1, p. 304, no. 457)',
    category: 'Knowledge & Waraʿ',
  },
  {
    id: 'athar-03',
    speaker: 'Yaḥyā ibn Maʿīn',
    speakerTitle: 'Imām of al-Jarḥ wa-t-Taʿdīl (d. 233H)',
    arabicText:
      'إِنَّا لَنَطْعَنُ عَلَى أَقْوَامٍ لَعَلَّهُمْ قَدْ حَطُّوا رِحَالَهُمْ فِي الجَنَّةِ مِنْ أَكْثَرَ مِنْ مِائَتَيْ سَنَةٍ.',
    englishText:
      'Indeed, we speak critically of narrators who may well have unpacked their saddles in Paradise more than two hundred years ago.',
    source:
      'Siyar Aʿlām an-Nubalāʾ by adh-Dhahabī (vol. 11, p. 95), ʿUlūm al-Ḥadīth by Ibn aṣ-Ṣalāḥ (Type 61, p. 390), & Tārīkh Dimashq by Ibn ʿAsākir (vol. 35, p. 386)',
    category: 'Preserving the Sunnah',
  },
  {
    id: 'athar-04',
    speaker: 'Isḥāq ibn Rāhawayh',
    speakerTitle: 'Imām of Khurāsān (d. 238H)',
    arabicText:
      'لَوْ سَأَلْتَ الجُهَّالَ عَنِ السَّوَادِ الأَعْظَمِ قَالُوا: جَمَاعَةُ النَّاسِ، وَلَا يَعْلَمُونَ أَنَّ الجَمَاعَةَ عَالِمٌ مُتَمَسِّكٌ بِأَثَرِ النَّبِيِّ ﷺ وَطَرِيقِهِ، فَمَنْ كَانَ مَعَهُ وَتَبِعَهُ فَهُوَ الجَمَاعَةُ، وَمَنْ خَالَفَهُ فِيهِ تَرَكَ الجَمَاعَةَ.',
    englishText:
      'If you were to ask the ignorant about the Great Majority (as-Sawād al-Aʿẓam), they would say: “The masses of people!” They do not know that the Jamāʿah is a scholar clinging firmly to the narration of the Prophet ﷺ and his way; whoever is with him and follows him is the Jamāʿah, and whoever opposes him in that has abandoned the Jamāʿah.',
    source:
      'Ḥilyat al-Awliyāʾ by Abū Nuʿaym (vol. 9, pp. 238–239, biography of Muḥammad ibn Aslam aṭ-Ṭūsī)',
    category: 'The True Jamāʿah',
  },
  {
    id: 'athar-05',
    speaker: 'Abū ʿUbayd al-Qāsim ibn Sallām',
    speakerTitle: 'Imām of Fiqh, Ḥadīth & Language (d. 224H)',
    arabicText:
      'المُتَّبِعُ لِلسُّنَّةِ كَالقَابِضِ عَلَى الجَمْرِ، وَهُوَ اليَوْمَ عِنْدِي أَفْضَلُ مِنْ ضَرْبِ السَّيْفِ فِي سَبِيلِ اللَّهِ عَزَّ وَجَلَّ.',
    englishText:
      'The one who follows the Sunnah is like one grasping a burning coal; and today, in my view, that is better than striking with the sword in the path of Allāh, the Mighty and Majestic.',
    source:
      'Tārīkh Baghdād by al-Khaṭīb al-Baghdādī (vol. 12, p. 410) & Siyar Aʿlām an-Nubalāʾ by adh-Dhahabī (vol. 10, p. 499)',
    category: 'Steadfastness Upon the Sunnah',
  },
  {
    id: 'athar-06',
    speaker: 'Abū Ḥātim ar-Rāzī',
    speakerTitle: 'Imām of al-Jarḥ wa-t-Taʿdīl (d. 277H)',
    arabicText:
      'عَلَامَةُ أَهْلِ البِدَعِ الوَقِيعَةُ فِي أَهْلِ الأَثَرِ، وَعَلَامَةُ الزَّنَادِقَةِ تَسْمِيَتُهُمْ أَهْلَ الأَثَرِ حَشْوِيَّةً يُرِيدُونَ إِبْطَالَ الآثَارِ.',
    englishText:
      'The sign of the people of innovation is their disparaging of the People of Transmitted Narrations (Ahl al-Athar); and the sign of the heretics is their calling the People of Athar “Ḥashwiyyah,” intending thereby to nullify the narrations.',
    source:
      'Sharḥ Uṣūl Iʿtiqād Ahl as-Sunnah by al-Lālakāʾī (ed. al-Ghāmidī, vol. 1, p. 179, no. 321), Aṣl as-Sunnah wa-Iʿtiqād ad-Dīn (via Ibn Abī Ḥātim), & ʿAqīdat as-Salaf wa-Aṣḥāb al-Ḥadīth by aṣ-Ṣābūnī',
    category: 'Signs of Ahl al-Athar',
  },
  {
    id: 'athar-07',
    speaker: 'Qutaybah ibn Saʿīd',
    speakerTitle: 'Shaykh al-Islām of Khurāsān (d. 240H)',
    arabicText:
      'إِذَا رَأَيْتَ الرَّجُلَ يُحِبُّ أَهْلَ الحَدِيثِ، مِثْلَ يَحْيَى بْنِ سَعِيدٍ، وَعَبْدِ الرَّحْمَنِ بْنِ مَهْدِيٍّ، وَأَحْمَدَ بْنِ حَنْبَلٍ، وَإِسْحَاقَ بْنِ رَاهَوَيْهِ — وَذَكَرَ قَوْمًا آخَرِينَ — فَإِنَّهُ عَلَى السُّنَّةِ، وَمَنْ خَالَفَ هَؤُلَاءِ فَاعْلَمْ أَنَّهُ مُبْتَدِعٌ.',
    englishText:
      'When you see a man who loves the People of Ḥadīth—such as Yaḥyā ibn Saʿīd, ʿAbd ar-Raḥmān ibn Mahdī, Aḥmad ibn Ḥanbal, and Isḥāq ibn Rāhawayh—then he is upon the Sunnah; and whoever opposes these Imāms, know that he is an innovator.',
    source:
      'Sharḥ Uṣūl Iʿtiqād Ahl as-Sunnah by al-Lālakāʾī (ed. al-Ghāmidī, vol. 1, p. 51, no. 59)',
    category: 'Love for Ahl al-Ḥadīth',
  },
  {
    id: 'athar-08',
    speaker: 'Nuʿaym ibn Ḥammād al-Khuzāʿī',
    speakerTitle: 'Teacher of Imām al-Bukhārī (d. 228H)',
    arabicText:
      'مَنْ شَبَّهَ اللَّهَ بِشَيْءٍ مِنْ خَلْقِهِ فَقَدْ كَفَرَ، وَمَنْ أَنْكَرَ مَا وَصَفَ اللَّهُ بِهِ نَفْسَهُ فَقَدْ كَفَرَ، فَلَيْسَ مَا وَصَفَ اللَّهُ بِهِ نَفْسَهُ وَرَسُولُهُ تَشْبِيهًا.',
    englishText:
      'Whoever likens Allāh to anything of His creation has disbelieved, and whoever denies what Allāh has described Himself with has disbelieved; for there is no likeness to creation in what Allāh described Himself with or what His Messenger described Him with.',
    source:
      'Sharḥ Uṣūl Iʿtiqād Ahl as-Sunnah by al-Lālakāʾī (ed. al-Ghāmidī, vol. 3, p. 587, no. 936), al-ʿUluww & Siyar Aʿlām an-Nubalāʾ by adh-Dhahabī',
    category: 'Affirming the Divine Attributes',
  },
  {
    id: 'athar-09',
    speaker: 'Ibn Abī Mulaykah',
    speakerTitle: 'Qāḍī of Makkah among the Tābiʿīn (d. 117H)',
    arabicText:
      'أَدْرَكْتُ ثَلَاثِينَ مِنْ أَصْحَابِ النَّبِيِّ ﷺ كُلُّهُمْ يَخَافُ النِّفَاقَ عَلَى نَفْسِهِ، مَا مِنْهُمْ أَحَدٌ يَقُولُ: إِنَّهُ عَلَى إِيمَانِ جِبْرِيلَ وَمِيكَائِيلَ.',
    englishText:
      'I met thirty of the Companions of the Prophet ﷺ, every single one of them fearing hypocrisy for himself; not one of them claimed that his faith was equal to the faith of Jibrīl and Mīkāʾīl.',
    source:
      'Ṣaḥīḥ al-Bukhārī (Sulṭāniyyah ed., vol. 1, p. 18, Kitāb al-Īmān, Chapter: A Believer’s Fear That His Deeds Might Be Nullified Unawares, muʿallaq)',
    category: 'Fearing Hypocrisy',
  },
  {
    id: 'athar-10',
    speaker: 'ʿAbdullāh ibn ʿAwn',
    speakerTitle: 'Imām and Master of Baṣrah (d. 150H)',
    arabicText:
      'ثَلَاثٌ أُحِبُّهُنَّ لِنَفْسِي وَلِإِخْوَانِي: هَذِهِ السُّنَّةُ أَنْ يَتَعَلَّمُوهَا وَيَسْأَلُوا عَنْهَا، وَالقُرْآنُ أَنْ يَتَفَهَّمُوهُ وَيَسْأَلُوا عَنْهُ، وَيَدَعُوا النَّاسَ إِلَّا مِنْ خَيْرٍ.',
    englishText:
      'Three things I love for myself and for my brothers: this Sunnah, that they learn it and ask about it; the Qurʾān, that they seek to understand it and ask about it; and that they leave people alone except for good.',
    source:
      'Ṣaḥīḥ al-Bukhārī (Sulṭāniyyah ed., vol. 9, p. 92, Kitāb al-Iʿtiṣām bi-l-Kitāb wa-s-Sunnah, Bāb al-Iqtidāʾ bi-Sunan Rasūlillāh ﷺ, muʿallaq)',
    category: 'The Essentials of a Seeker',
  },
  {
    id: 'athar-11',
    speaker: 'Muḥammad ibn Wāsiʿ',
    speakerTitle: 'Devout Worshipper of the Tābiʿīn (d. 123H)',
    arabicText:
      'لَوْ كَانَ يُوجَدُ لِلذُّنُوبِ رِيحٌ، مَا قَدَرْتُمْ أَنْ تَدْنُوا مِنِّي مِنْ نَتْنِ رِيحِي.',
    englishText:
      'If sins had an odor, you would not be able to come near me because of the stench of my smell.',
    source:
      'Ḥilyat al-Awliyāʾ by Abū Nuʿaym (vol. 3, p. 30) & Siyar Aʿlām an-Nubalāʾ by adh-Dhahabī (vol. 6, p. 120)',
    category: 'Humility & Self-Reckoning',
  },
  {
    id: 'athar-12',
    speaker: 'Masrūq ibn al-Ajdaʿ',
    speakerTitle: 'Senior Student of Ibn Masʿūd (d. 63H)',
    arabicText:
      'كَفَى بِالمَرْءِ عِلْمًا أَنْ يَخْشَى اللَّهَ، وَكَفَى بِالمَرْءِ جَهْلًا أَنْ يُعْجَبَ بِعَمَلِهِ.',
    englishText:
      'Sufficient is it as knowledge for a man that he fears Allāh with reverent awe, and sufficient is it as ignorance for a man that he is amazed by his own deeds.',
    source:
      'Sunan ad-Dārimī (Muqaddimah, no. 383), Shuʿab al-Īmān by al-Bayhaqī (no. 734), Kitāb az-Zuhd by Imām Aḥmad, & Jāmiʿ Bayān al-ʿIlm wa-Faḍlihi by Ibn ʿAbd al-Barr',
    category: 'True Knowledge & Reverence',
  },
  {
    id: 'athar-13',
    speaker: 'Bilāl ibn Saʿd',
    speakerTitle: 'Preacher and Devout Tābiʿī of Damascus (d. ~110H)',
    arabicText:
      'لَا تَنْظُرْ إِلَى صِغَرِ الخَطِيئَةِ، وَلَكِنِ انْظُرْ إِلَى عَظَمَةِ مَنْ عَصَيْتَ.',
    englishText:
      'Do not look at the smallness of the sin, rather look at the greatness of the One Whom you have disobeyed.',
    source:
      'Kitāb az-Zuhd by Ibn al-Mubārak (no. 62 / no. 291), Ḥilyat al-Awliyāʾ by Abū Nuʿaym (vol. 5, p. 223), Shuʿab al-Īmān by al-Bayhaqī (no. 6759), & Siyar Aʿlām an-Nubalāʾ by adh-Dhahabī (vol. 5, p. 91)',
    category: 'Veneration of Allāh',
  },
  {
    id: 'athar-14',
    speaker: 'Wahb ibn Munabbih',
    speakerTitle: 'Scholar of Early Narrations (d. 114H)',
    arabicText:
      'مَثَلُ الَّذِي يَدْعُو بِغَيْرِ عَمَلٍ، مَثَلُ الَّذِي يَرْمِي بِغَيْرِ وَتَرٍ.',
    englishText:
      'The likeness of one who supplicates without righteous action is like one who shoots an arrow without a bowstring.',
    source:
      'al-Muṣannaf by Ibn Abī Shaybah (vol. 7, p. 39, Kitāb ad-Duʿāʾ, no. 31235) & Ḥilyat al-Awliyāʾ by Abū Nuʿaym (vol. 4, p. 53)',
    category: 'Duʿāʾ Coupled with Action',
  },
  {
    id: 'athar-15',
    speaker: 'ʿAwn ibn ʿAbdillāh ibn ʿUtbah',
    speakerTitle: 'Wise Imām of Kūfah (d. ~110H)',
    arabicText:
      'مَا أَنْزَلَ المَوْتَ كُنْهَ مَنْزِلَتِهِ مَنْ عَدَّ غَدًا مِنْ أَجَلِهِ، كَمْ مِنْ مُسْتَقْبِلٍ يَوْمًا لَا يَسْتَكْمِلُهُ، وَكَمْ مِنْ مُؤَمِّلٍ لِغَدٍ لَا يُدْرِكُهُ.',
    englishText:
      'He has not given death its true place who counts tomorrow as part of his lifespan. How many welcome a day they will not finish, and how many hope for a tomorrow they will never reach!',
    source:
      'Qaṣr al-Amal by Ibn Abī ad-Dunyā (no. 58) & Jāmiʿ al-ʿUlūm wa-l-Ḥikam by Ibn Rajab (under Ḥadīth no. 40)',
    category: 'Shortness of Hope',
  },
  {
    id: 'athar-16',
    speaker: 'Maymūn ibn Mihrān',
    speakerTitle: 'Jurist and Governor of al-Jazīrah (d. 117H)',
    arabicText:
      'لَا يَكُونُ الرَّجُلُ مِنَ المُتَّقِينَ حَتَّى يُحَاسِبَ نَفْسَهُ أَشَدَّ مِنْ مُحَاسَبَةِ شَرِيكِهِ، حَتَّى يَعْلَمَ مِنْ أَيْنَ مَطْعَمُهُ، وَمِنْ أَيْنَ مَلْبَسُهُ، وَمِنْ أَيْنَ مَشْرَبُهُ، أَمِنْ حِلٍّ ذَلِكَ أَمْ مِنْ حَرَامٍ؟',
    englishText:
      'A man does not become one of the God-fearing until he holds himself to account more strictly than he audits his business partner—until he knows whence comes his food, whence comes his clothing, and whence comes his drink: is it from lawful or unlawful means?',
    source: 'Ḥilyat al-Awliyāʾ by Abū Nuʿaym (vol. 4, p. 89)',
    category: 'Self-Reckoning (Muḥāsabah)',
  },
  {
    id: 'athar-17',
    speaker: 'Shurayḥ al-Qāḍī',
    speakerTitle: 'Chief Judge of Kūfah (d. 78H)',
    arabicText:
      'إِنِّي لَأُصَابُ بِالمُصِيبَةِ فَأَحْمَدُ اللَّهَ عَلَيْهَا أَرْبَعَ مَرَّاتٍ: أَحْمَدُ إِذْ لَمْ تَكُنْ أَعْظَمَ مِمَّا هِيَ، وَأَحْمَدُ إِذْ رَزَقَنِي الصَّبْرَ عَلَيْهَا، وَأَحْمَدُ إِذْ وَفَّقَنِي لِلِاسْتِرْجَاعِ لِمَا أَرْجُو فِيهِ مِنَ الثَّوَابِ، وَأَحْمَدُ إِذْ لَمْ يَجْعَلْهَا فِي دِينِي.',
    englishText:
      'Whenever I am afflicted by a calamity, I praise Allāh for it four times: I praise Him that it was not greater than it is; I praise Him that He granted me patience to bear it; I praise Him that He guided me to say “Indeed to Allāh we belong and to Him we return” for the reward I hope therein; and I praise Him that He did not place the calamity in my religion.',
    source:
      'Shuʿab al-Īmān by al-Bayhaqī (no. 9507) & Siyar Aʿlām an-Nubalāʾ by adh-Dhahabī (vol. 4, biography of Shurayḥ al-Qāḍī)',
    category: 'Patience & Gratitude in Trial',
  },
  {
    id: 'athar-18',
    speaker: 'Abū Qilābah al-Jarmī',
    speakerTitle: 'Senior Tābiʿī Imām of Baṣrah (d. 104H)',
    arabicText:
      'مَا ابْتَدَعَ رَجُلٌ بِدْعَةً إِلَّا اسْتَحَلَّ السَّيْفَ.',
    englishText:
      'No man ever innovates a religious innovation except that he eventually deems the sword lawful.',
    source:
      'Sharḥ Uṣūl Iʿtiqād Ahl as-Sunnah by al-Lālakāʾī (ed. al-Ghāmidī, vol. 1, p. 143, no. 247), Sunan ad-Dārimī (vol. 1, p. 231, no. 99), & ash-Sharīʿah by al-Ājurrī',
    category: 'The Fruit of Innovation',
  },
  {
    id: 'athar-19',
    speaker: 'ʿAmr ibn Qays al-Malāʾī',
    speakerTitle: 'Devout Imām of Kūfah (d. 146H)',
    arabicText:
      'إِذَا رَأَيْتَ الشَّابَّ أَوَّلَ مَا يَنْشَأُ مَعَ أَهْلِ السُّنَّةِ وَالجَمَاعَةِ فَارْجُهُ، وَإِذَا رَأَيْتَهُ مَعَ أَهْلِ البِدَعِ فَايْأَسْ مِنْهُ، فَإِنَّ الشَّابَّ عَلَى أَوَّلِ نُشُوئِهِ.',
    englishText:
      'When you see a youth first growing up in the company of Ahl as-Sunnah wa-l-Jamāʿah, have good hope for him; and when you see him with the people of innovation, despair of him, for a youth remains upon how he is first raised.',
    source: 'al-Ibānah al-Kubrā by Ibn Baṭṭah (vol. 1, p. 205)',
    category: 'Upbringing Upon the Sunnah',
  },
  {
    id: 'athar-20',
    speaker: 'Sufyān ath-Thawrī',
    speakerTitle: 'Commander of the Faithful in Ḥadīth (d. 161H)',
    arabicText:
      'مَنْ أَصْغَى بِأُذُنِهِ إِلَى صَاحِبِ بِدْعَةٍ خَرَجَ مِنْ عِصْمَةِ اللَّهِ وَوُكِلَ إِلَيْهَا.',
    englishText:
      'Whoever lends his ear to a person of innovation departs from the protection of Allāh and is left to that innovation.',
    source:
      'Sharḥ as-Sunnah by al-Barbahārī (p. 102, no. 125) & al-Ibānah al-Kubrā by Ibn Baṭṭah (vol. 2, p. 461, no. 586)',
    category: 'Guarding the Heart from Doubts',
  },
  {
    id: 'athar-21',
    speaker: 'Imām Mālik ibn Anas',
    speakerTitle: 'Imām of Dār al-Hijrah (d. 179H)',
    arabicText:
      'أَوَكُلَّمَا جَاءَنَا رَجُلٌ أَجْدَلُ مِنْ رَجُلٍ؛ تَرَكْنَا مَا نَزَلَ بِهِ جِبْرِيلُ عَلَى مُحَمَّدٍ ﷺ لِجَدَلِهِ؟!',
    englishText:
      'Every time a man comes to us who is more skilled in disputation than another, are we to abandon what Jibrīl brought down upon Muḥammad ﷺ because of his argumentation?!',
    source:
      'Sharḥ Uṣūl Iʿtiqād Ahl as-Sunnah by al-Lālakāʾī (ed. al-Ghāmidī, vol. 1, p. 163, no. 294), Siyar Aʿlām an-Nubalāʾ by adh-Dhahabī, al-Ibānah al-Kubrā by Ibn Baṭṭah, & Sharaf Aṣḥāb al-Ḥadīth by al-Khaṭīb al-Baghdādī',
    category: 'Rejecting Disputation Over Revelation',
  },
  {
    id: 'athar-22',
    speaker: 'Sulaymān at-Taymī',
    speakerTitle: 'Imām and Devout Scholar of Baṣrah (d. 143H)',
    arabicText:
      'لَوْ أَخَذْتَ بِرُخْصَةِ كُلِّ عَالِمٍ، اجْتَمَعَ فِيكَ الشَّرُّ كُلُّهُ.',
    englishText:
      'If you were to take the concession of every scholar, all evil would be gathered together inside you.',
    source: 'Jāmiʿ Bayān al-ʿIlm wa-Faḍlihi by Ibn ʿAbd al-Barr (vol. 2, p. 92)',
    category: 'Avoiding Concession-Hunting',
  },
  {
    id: 'athar-23',
    speaker: 'Ayyūb as-Sakhtiyānī',
    speakerTitle: 'Master of the Jurists of Baṣrah (d. 131H)',
    arabicText:
      'إِنَّ الخَوَارِجَ اخْتَلَفُوا فِي الِاسْمِ وَاجْتَمَعُوا عَلَى السَّيْفِ.',
    englishText:
      'Indeed, the Khawārij differed in their names, yet they united upon the sword. (Narrated by Sallām ibn Abī Muṭīʿ, who noted Ayyūb applied this to the sects of innovation.)',
    source:
      'Sharḥ Uṣūl Iʿtiqād Ahl as-Sunnah by al-Lālakāʾī (ed. al-Ghāmidī, vol. 1, p. 162, no. 290) & ash-Sharīʿah by al-Ājurrī',
    category: 'Unity of Deviant Sects Upon Strife',
  },
  {
    id: 'athar-24',
    speaker: 'ʿAbdullāh ibn Masʿūd',
    speakerTitle: 'Companion of the Prophet ﷺ (d. 32H)',
    arabicText:
      'مَنْ كَانَ يُحِبُّ أَنْ يَعْلَمَ أَنَّهُ يُحِبُّ اللَّهَ وَرَسُولَهُ، فَلْيَعْرِضْ نَفْسَهُ عَلَى القُرْآنِ، فَإِنْ أَحَبَّ القُرْآنَ فَهُوَ يُحِبُّ اللَّهَ وَرَسُولَهُ.',
    englishText:
      'Whoever wishes to know whether he loves Allāh and His Messenger, let him measure himself against the Qurʾān; if he loves the Qurʾān, then indeed he loves Allāh and His Messenger.',
    source:
      'al-Muʿjam al-Kabīr by aṭ-Ṭabarānī (vol. 9, p. 132, no. 8657 / no. 8684), Shuʿab al-Īmān by al-Bayhaqī (vol. 3, p. 353, no. 2017), & Sunan Saʿīd ibn Manṣūr (no. 2)',
    category: 'The Measure of Love for Allāh',
  },
  {
    id: 'athar-25',
    speaker: 'Abū Zurʿah ar-Rāzī',
    speakerTitle: 'Great Ḥāfiẓ and Imām of Rayy (d. 264H)',
    arabicText:
      'إِذَا رَأَيْتَ الرَّجُلَ يَنْتَقِصُ أَحَدًا مِنْ أَصْحَابِ رَسُولِ اللَّهِ ﷺ فَاعْلَمْ أَنَّهُ زِنْدِيقٌ، وَذَلِكَ أَنَّ الرَّسُولَ ﷺ عِنْدَنَا حَقٌّ، وَالقُرْآنَ حَقٌّ، وَإِنَّمَا أَدَّى إِلَيْنَا هَذَا القُرْآنَ وَالسُّنَنَ أَصْحَابُ رَسُولِ اللَّهِ ﷺ، وَإِنَّمَا يُرِيدُونَ أَنْ يَجْرَحُوا شُهُودَنَا لِيُبْطِلُوا الكِتَابَ وَالسُّنَّةَ، وَالجَرْحُ بِهِمْ أَوْلَى، وَهُمْ زَنَادِقَةٌ.',
    englishText:
      'When you see a man disparaging any one of the Companions of the Messenger of Allāh ﷺ, know that he is a heretic (zindīq). That is because the Messenger ﷺ is true in our sight, the Qurʾān is true, and it was none other than the Companions of the Messenger of Allāh ﷺ who transmitted this Qurʾān and the Sunnah to us. They only seek to discredit our witnesses in order to nullify the Book and the Sunnah—yet discrediting is far more fitting for them, for they are heretics.',
    source: 'al-Kifāyah fī ʿIlm ar-Riwāyah by al-Khaṭīb al-Baghdādī (p. 97)',
    category: 'Defending the Companions',
  },
  {
    id: 'athar-26',
    speaker: 'Al-Ḥasan al-Baṣrī',
    speakerTitle: 'Imām of the Tābiʿīn in Baṣrah (d. 110H)',
    arabicText:
      'سُنَّتُكُمْ وَاللَّهِ الَّذِي لَا إِلَهَ إِلَّا هُوَ بَيْنَهُمَا؛ بَيْنَ الغَالِي وَالجَافِي، فَاصْبِرُوا عَلَيْهَا رَحِمَكُمُ اللَّهُ، فَإِنَّ أَهْلَ السُّنَّةِ كَانُوا أَقَلَّ النَّاسِ فِيمَا مَضَى، وَهُمْ أَقَلَّ النَّاسِ فِيمَا بَقِيَ.',
    englishText:
      'Your Sunnah—by Allāh besides Whom none has the right to be worshipped—lies between the two: between the extremist and the negligent. So remain patient upon it, may Allāh have mercy upon you, for Ahl as-Sunnah were the fewest of people in times past, and they are the fewest of people in what remains.',
    source:
      'Sunan ad-Dārimī (Muqaddimah, no. 216 / no. 222) & Ighāthat al-Lahfān by Ibn al-Qayyim (Chapter 10)',
    category: 'The Middle Path of the Sunnah',
  },
  {
    id: 'athar-27',
    speaker: 'ʿUmar ibn ʿAbd al-ʿAzīz',
    speakerTitle: 'Rightly Guided Umayyad Caliph (d. 101H)',
    arabicText:
      'إِذَا رَأَيْتَ قَوْمًا يَتَنَاجَوْنَ فِي دِينِهِمْ بِشَيْءٍ دُونَ العَامَّةِ، فَاعْلَمْ أَنَّهُمْ عَلَى تَأْسِيسِ ضَلَالَةٍ.',
    englishText:
      'When you see a people conferring secretly in matters of their religion apart from the general body of Muslims, know that they are laying the foundation of misguidance.',
    source:
      'Sharḥ Uṣūl Iʿtiqād Ahl as-Sunnah by al-Lālakāʾī (ed. al-Ghāmidī, vol. 1, p. 135, no. 251), Kitāb az-Zuhd by Imām Aḥmad, & Ḥilyat al-Awliyāʾ by Abū Nuʿaym',
    category: 'Clarity vs. Secrecy in Religion',
  },
  {
    id: 'athar-28',
    speaker: 'Imām al-Awzāʿī',
    speakerTitle: 'Imām of ash-Shām (d. 157H)',
    arabicText:
      'إِذَا أَرَادَ اللَّهُ بِقَوْمٍ شَرًّا أَلْزَمَهُمُ الجَدَلَ، وَمَنَعَهُمُ العَمَلَ.',
    englishText:
      'When Allāh wills evil for a people, He afflicts them with argumentation and deprives them of righteous action.',
    source:
      'Sharḥ Uṣūl Iʿtiqād Ahl as-Sunnah by al-Lālakāʾī (ed. al-Ghāmidī, vol. 1, p. 145, no. 296) & Jāmiʿ Bayān al-ʿIlm wa-Faḍlihi by Ibn ʿAbd al-Barr',
    category: 'Action Over Disputation',
  },
  {
    id: 'athar-29',
    speaker: 'Sufyān ath-Thawrī',
    speakerTitle: 'Commander of the Faithful in Ḥadīth (d. 161H)',
    arabicText:
      'الزُّهْدُ فِي الدُّنْيَا قِصَرُ الأَمَلِ، لَيْسَ بِأَكْلِ الغَلِيظِ وَلَا لُبْسِ الخَشِنِ.',
    englishText:
      'True asceticism (zuhd) in this world is shortness of worldly hope—it is not eating coarse food nor wearing rough garments.',
    source:
      'Ḥilyat al-Awliyāʾ by Abū Nuʿaym (vol. 6, p. 386), Siyar Aʿlām an-Nubalāʾ by adh-Dhahabī (vol. 7, p. 243), & Kitāb az-Zuhd by Ibn Abī ad-Dunyā',
    category: 'The Reality of Zuhd',
  },
  {
    id: 'athar-30',
    speaker: 'Maʿrūf al-Karkhī',
    speakerTitle: 'Renowned Ascetic of Baghdād (d. 200H)',
    arabicText:
      'كَلَامُ العَبْدِ فِيمَا لَا يَعْنِيهِ خِذْلَانٌ مِنَ اللَّهِ عَزَّ وَجَلَّ.',
    englishText:
      'A servant’s speaking about that which does not concern him is a sign of being forsaken by Allāh, the Mighty and Majestic.',
    source:
      'Ḥilyat al-Awliyāʾ by Abū Nuʿaym (vol. 8, p. 361), Shuʿab al-Īmān by al-Bayhaqī (vol. 7, no. 4705), & Jāmiʿ al-ʿUlūm wa-l-Ḥikam by Ibn Rajab (vol. 1, p. 295, under Ḥadīth no. 12)',
    category: 'Guarding the Tongue',
  },
  {
    id: 'athar-31',
    speaker: 'Imām al-Awzāʿī',
    speakerTitle: 'Imām of ash-Shām (d. 157H)',
    arabicText:
      'إِنَّ المُؤْمِنَ يَقُولُ قَلِيلًا وَيَعْمَلُ كَثِيرًا، وَإِنَّ المُنَافِقَ يَقُولُ كَثِيرًا وَيَعْمَلُ قَلِيلًا.',
    englishText:
      'Indeed, the believer speaks little and acts much, while the hypocrite speaks much and acts little.',
    source:
      'Ḥilyat al-Awliyāʾ by Abū Nuʿaym (vol. 6, p. 142) & Siyar Aʿlām an-Nubalāʾ by adh-Dhahabī (vol. 7, p. 125)',
    category: 'Character of the Believer',
  },
  {
    id: 'athar-32',
    speaker: 'Abū Qilābah al-Jarmī',
    speakerTitle: 'Senior Tābiʿī Imām of Baṣrah (d. 104H)',
    arabicText:
      'لَا تُجَالِسُوا أَهْلَ الأَهْوَاءِ، وَلَا تُجَادِلُوهُمْ؛ فَإِنِّي لَا آمَنُ أَنْ يَغْمِسُوكُمْ فِي ضَلَالَتِهِمْ، أَوْ يُلْبِسُوا عَلَيْكُمْ بَعْضَ مَا تَعْرِفُونَ.',
    englishText:
      'Do not sit with the people of desires, nor dispute with them; for I do not feel safe that they will not immerse you in their misguidance or confuse you regarding some of what you already know.',
    source:
      'Sharḥ Uṣūl Iʿtiqād Ahl as-Sunnah by al-Lālakāʾī (ed. al-Ghāmidī, vol. 1, p. 151, nos. 243–244), Sunan ad-Dārimī (no. 404), al-Ibānah al-Kubrā by Ibn Baṭṭah (vol. 2, p. 435), & ash-Sharīʿah by al-Ājurrī',
    category: 'Avoiding the People of Desires',
  },
  {
    id: 'athar-33',
    speaker: 'Ayyūb as-Sakhtiyānī',
    speakerTitle: 'Master of the Jurists of Baṣrah (d. 131H)',
    arabicText:
      'إِنَّهُ لَيَبْلُغُنِي مَوْتُ الرَّجُلِ مِنْ أَهْلِ السُّنَّةِ فَكَأَنَّمَا أَفْقِدُ بِهِ بَعْضَ أَعْضَائِي.',
    englishText:
      'Indeed, news of the death of a man from Ahl as-Sunnah reaches me, and it is as though I have lost one of my own limbs.',
    source:
      'Sharḥ Uṣūl Iʿtiqād Ahl as-Sunnah by al-Lālakāʾī (ed. al-Ghāmidī, vol. 1, p. 66, no. 29) & Ḥilyat al-Awliyāʾ by Abū Nuʿaym',
    category: 'Brotherhood Upon the Sunnah',
  },
  {
    id: 'athar-34',
    speaker: 'Al-Ḥasan al-Baṣrī',
    speakerTitle: 'Imām of the Tābiʿīn in Baṣrah (d. 110H)',
    arabicText:
      'هَانَتْ عَلَيْهِمْ أَنْفُسُهُمْ فَعَصَوُا اللَّهَ، وَلَوْ عَزَّتْ عَلَيْهِمْ لَعَصَمَهُمْ.',
    englishText:
      'Their own souls became cheap in their eyes, so they disobeyed Allāh; had their souls been noble to them, He would have protected them from sin.',
    source:
      'al-Jawāb al-Kāfī by Ibn al-Qayyim (p. 58, Chapter: Hawān al-ʿĀṣī ʿalā Rabbihi); cf. Ḥilyat al-Awliyāʾ by Abū Nuʿaym (vol. 9, p. 261)',
    category: 'Dignity in Obedience',
  },
  {
    id: 'athar-35',
    speaker: 'Yaḥyā ibn Abī Kathīr',
    speakerTitle: 'Imām of al-Yamāmah (d. 129H)',
    arabicText:
      'تَعَلَّمُوا النِّيَّةَ، فَإِنَّهَا أَبْلَغُ مِنَ العَمَلِ.',
    englishText:
      'Learn how to rectify the intention, for indeed it reaches further than the deed itself.',
    source:
      'Ḥilyat al-Awliyāʾ by Abū Nuʿaym (vol. 3, p. 70) & Jāmiʿ al-ʿUlūm wa-l-Ḥikam by Ibn Rajab (vol. 1, p. 68, under Ḥadīth no. 1)',
    category: 'Rectifying the Intention',
  },
  {
    id: 'athar-36',
    speaker: 'ʿAbdullāh ibn al-Mubārak',
    speakerTitle: 'Imām of the Mujāhidīn & Ḥadīth Masters (d. 181H)',
    arabicText:
      'رُبَّ عَمَلٍ صَغِيرٍ تُعَظِّمُهُ النِّيَّةُ، وَرُبَّ عَمَلٍ كَبِيرٍ تُصَغِّرُهُ النِّيَّةُ.',
    englishText:
      'Many a small deed is magnified by its intention, and many a great deed is diminished by its intention.',
    source:
      'Jāmiʿ al-ʿUlūm wa-l-Ḥikam by Ibn Rajab (vol. 1, p. 70, under Ḥadīth no. 1) & Ḥilyat al-Awliyāʾ by Abū Nuʿaym (vol. 8, p. 162)',
    category: 'Weight of Sincere Intention',
  },
  {
    id: 'athar-37',
    speaker: 'Nuʿaym ibn Ḥammād al-Khuzāʿī',
    speakerTitle: 'Teacher of Imām al-Bukhārī (d. 228H)',
    arabicText:
      'إِذَا فَسَدَتِ الجَمَاعَةُ فَعَلَيْكَ بِمَا كَانَتْ عَلَيْهِ الجَمَاعَةُ قَبْلَ أَنْ تَفْسُدَ، وَإِنْ كُنْتَ وَحْدَكَ، فَإِنَّكَ أَنْتَ الجَمَاعَةُ حِينَئِذٍ.',
    englishText:
      'When the community becomes corrupted, hold fast to what the community was upon before it became corrupted—even if you are alone, for you yourself are the Jamāʿah at that time.',
    source:
      'Iʿlām al-Muwaqqiʿīn by Ibn al-Qayyim (vol. 5, p. 389, citing al-Madkhal ilā as-Sunan al-Kubrā by al-Bayhaqī) & al-Iʿtiṣām by ash-Shāṭibī',
    category: 'Clinging to Original Guidance',
  },
  {
    id: 'athar-38',
    speaker: 'Abū Bakr ibn ʿAyyāsh',
    speakerTitle: 'Imām and Reciter of Kūfah (d. 193H)',
    arabicText:
      'أَهْلُ السُّنَّةِ يَمُوتُونَ وَيَبْقَى ذِكْرُهُمْ، وَأَهْلُ البِدْعَةِ يَمُوتُونَ وَيَمُوتُ ذِكْرُهُمْ.',
    englishText:
      'The People of the Sunnah pass away while their remembrance lives on, whereas the people of innovation pass away and their remembrance dies with them.',
    source:
      'Majmūʿ al-Fatāwā by Shaykh al-Islām Ibn Taymiyyah (vol. 16, p. 528)',
    category: 'Enduring Legacy of the Sunnah',
  },
  {
    id: 'athar-39',
    speaker: 'Al-Fuḍayl ibn ʿIyāḍ',
    speakerTitle: 'Shaykh al-Islām and Worshipper of the Ḥaram (d. 187H)',
    arabicText:
      'مَنْ أَحَبَّ صَاحِبَ بِدْعَةٍ أَحْبَطَ اللَّهُ عَمَلَهُ، وَأَخْرَجَ نُورَ الإِسْلَامِ مِنْ قَلْبِهِ.',
    englishText:
      'Whoever loves a person of innovation, Allāh nullifies his deeds and removes the light of Islām from his heart.',
    source:
      'Sharḥ Uṣūl Iʿtiqād Ahl as-Sunnah by al-Lālakāʾī (ed. al-Ghāmidī, vol. 1, p. 137, no. 263), al-Ibānah al-Kubrā by Ibn Baṭṭah (vol. 2, p. 460, no. 440), & Ḥilyat al-Awliyāʾ by Abū Nuʿaym (vol. 8, p. 103)',
    category: 'Allegiance to the Sunnah',
  },
  {
    id: 'athar-40',
    speaker: 'Al-Ḥasan ibn Ṣāliḥ',
    speakerTitle: 'Jurist and Ascetic of Kūfah (d. 169H)',
    arabicText:
      'إِنَّ الشَّيْطَانَ لَيَفْتَحُ لِلْعَبْدِ تِسْعَةً وَتِسْعِينَ بَابًا مِنَ الخَيْرِ، يُرِيدُ بِهِ بَابًا وَاحِدًا مِنَ الشَّرِّ.',
    englishText:
      'Indeed, Shayṭān opens ninety-nine doors of apparent good for a servant, intending thereby to lead him to a single door of evil.',
    source: 'Talbīs Iblīs by Ibn al-Jawzī (p. 37, Chapter 4)',
    category: 'Discerning the Traps of Shayṭān',
  },
  {
    id: 'athar-41',
    speaker: 'Aḥmad ibn Sinān al-Qaṭṭān',
    speakerTitle: 'Imām and Ḥāfiẓ of Wāsiṭ (d. 258H)',
    arabicText:
      'لَيْسَ فِي الدُّنْيَا مُبْتَدِعٌ إِلَّا وَهُوَ يُبْغِضُ أَهْلَ الحَدِيثِ، فَإِذَا ابْتَدَعَ الرَّجُلُ نُزِعَتْ حَلَاوَةُ الحَدِيثِ مِنْ قَلْبِهِ.',
    englishText:
      'There is no innovator in the world except that he harbors hatred for the People of Ḥadīth; and whenever a man innovates, the sweetness of Ḥadīth is plucked from his heart.',
    source:
      'ʿAqīdat as-Salaf wa-Aṣḥāb al-Ḥadīth by aṣ-Ṣābūnī (p. 101, no. 163), Sharaf Aṣḥāb al-Ḥadīth by al-Khaṭīb al-Baghdādī (p. 87, no. 149), & Maʿrifat ʿUlūm al-Ḥadīth by al-Ḥākim (p. 35, no. 6)',
    category: 'Sweetness of the Prophetic Ḥadīth',
  },
  {
    id: 'athar-42',
    speaker: 'Abū Ismāʿīl al-Harawī',
    speakerTitle: 'Shaykh al-Islām of Herāt (d. 481H)',
    arabicText:
      'عُرِضْتُ عَلَى السَّيْفِ خَمْسَ مَرَّاتٍ، لَا يُقَالُ لِي: ارْجِعْ عَنْ مَذْهَبِكَ، لَكِنْ يُقَالُ لِي: اسْكُتْ عَمَّنْ خَالَفَكَ، فَأَقُولُ: لَا أَسْكُتُ.',
    englishText:
      'I was presented before the sword five times; it was not said to me, “Abandon your creed,” rather it was said to me, “Keep silent regarding those who oppose you.” Yet I said: “I will not keep silent.”',
    source: 'Siyar Aʿlām an-Nubalāʾ by adh-Dhahabī (vol. 18, pp. 509–510)',
    category: 'Courage in Speaking the Truth',
  },
  {
    id: 'athar-43',
    speaker: 'ʿAbdullāh ibn Wahb',
    speakerTitle: 'Imām and Jurist of Egypt (d. 197H)',
    arabicText:
      'لَوْلَا أَنَّ اللَّهَ أَنْقَذَنِي بِمَالِكٍ وَاللَّيْثِ لَضَلَلْتُ؛ أَكْثَرْتُ مِنَ الحَدِيثِ فَحَيَّرَنِي، فَكُنْتُ أَعْرِضُ ذَلِكَ عَلَى مَالِكٍ وَاللَّيْثِ فَيَقُولَانِ لِي: خُذْ هَذَا وَدَعْ هَذَا.',
    englishText:
      'Had Allāh not rescued me through Mālik and al-Layth, I would have gone astray. I gathered so many ḥadīths that they perplexed me, so I would present them to Mālik and al-Layth, and they would tell me: “Take this and leave that.”',
    source:
      'Tartīb al-Madārik by al-Qāḍī ʿIyāḍ (vol. 3, p. 236) & Siyar Aʿlām an-Nubalāʾ by adh-Dhahabī (vol. 9, biography of Ibn Wahb)',
    category: 'Combining Ḥadīth with Fiqh',
  },
  {
    id: 'athar-44',
    speaker: 'ʿAbdullāh ibn Dāwūd al-Khuraybī',
    speakerTitle: 'Devout Imām of Kūfah (d. 213H)',
    arabicText:
      'كَانُوا يَسْتَحِبُّونَ أَنْ يَكُونَ لِلرَّجُلِ خَبِيئَةٌ مِنْ عَمَلٍ صَالِحٍ، لَا تَعْلَمُ بِهِ زَوْجَتُهُ وَلَا غَيْرُهَا.',
    englishText:
      'They [the Salaf] used to love that a man have a hidden store of righteous deeds known neither to his wife nor to anyone else.',
    source:
      'Tahdhīb al-Kamāl by al-Mizzī (vol. 14, p. 464, bio no. 3245) & Siyar Aʿlām an-Nubalāʾ by adh-Dhahabī (vol. 9, p. 349)',
    category: 'Hidden Righteous Deeds',
  },
  {
    id: 'athar-45',
    speaker: 'Abū Bakr ibn ʿAyyāsh',
    speakerTitle: 'Imām and Reciter of Kūfah (d. 193H)',
    arabicText:
      'قِيلَ لِأَبِي بَكْرِ بْنِ عَيَّاشٍ: مَنِ السُّنِّيُّ؟ قَالَ: الَّذِي إِذَا ذُكِرَتِ الأَهْوَاءُ لَمْ يَتَعَصَّبْ لِشَيْءٍ مِنْهَا.',
    englishText:
      'Abū Bakr ibn ʿAyyāsh was asked: “Who is the Sunnī?” He replied: “The one who, when deviant inclinations and sects are mentioned, feels no partisan zeal for any one of them.”',
    source:
      'Sharḥ Uṣūl Iʿtiqād Ahl as-Sunnah by al-Lālakāʾī (ed. al-Ghāmidī, vol. 1, p. 72) & al-Iʿtiṣām by ash-Shāṭibī',
    category: 'Definition of the Sunnī',
  },
  {
    id: 'athar-46',
    speaker: 'Al-Qāsim ibn Muḥammad ibn Abī Bakr',
    speakerTitle: 'One of the Seven Jurists of Madīnah (d. 106H)',
    arabicText:
      'وَاللَّهِ لَئِنْ يَعِيشَ المَرْءُ جَاهِلًا بَعْدَ أَنْ يَعْلَمَ حَقَّ اللَّهِ عَزَّ وَجَلَّ عَلَيْهِ خَيْرٌ لَهُ مِنْ أَنْ يَقُولَ مَا لَا يَعْلَمُ.',
    englishText:
      'By Allāh, that a man live without extensive learning after knowing the right of Allāh upon him is far better for him than speaking about that of which he has no knowledge.',
    source: 'Sunan ad-Dārimī (vol. 1, p. 48, no. 112)',
    category: 'Restraint in Speaking Without Knowledge',
  },
  {
    id: 'athar-47',
    speaker: 'ʿAbdullāh ibn Masʿūd',
    speakerTitle: 'Companion of the Prophet ﷺ (d. 32H)',
    arabicText:
      'إِنَّكُمْ فِي زَمَانٍ كَثِيرٌ فُقَهَاؤُهُ، قَلِيلٌ خُطَبَاؤُهُ، قَلِيلٌ سُؤَّالُهُ، كَثِيرٌ مُعْطُوهُ، العَمَلُ فِيهِ قَائِدٌ لِلْهَوَى؛ وَسَيَأْتِي مِنْ بَعْدِكُمْ زَمَانٌ قَلِيلٌ فُقَهَاؤُهُ، كَثِيرٌ خُطَبَاؤُهُ، كَثِيرٌ سُؤَّالُهُ، قَلِيلٌ مُعْطُوهُ، الهَوَى فِيهِ قَائِدٌ لِلْعَمَلِ.',
    englishText:
      'You are in an era whose jurists are many and whose speechmakers are few, whose beggars are few and whose givers are many, in which righteous action leads desire; yet there will come after you an era whose jurists are few and whose speechmakers are many, whose beggars are many and whose givers are few, in which desire leads action.',
    source:
      'al-Adab al-Mufrad by al-Bukhārī (p. 275, no. 789) & al-Muwaṭṭaʾ by Imām Mālik (vol. 1, p. 173, no. 88)',
    category: 'Signs of a Changing Age',
  },
  {
    id: 'athar-48',
    speaker: 'Saʿīd ibn Jubayr',
    speakerTitle: 'Imām of Tafsīr and Fiqh among the Tābiʿīn (d. 95H)',
    arabicText:
      'إِنَّ الخَشْيَةَ أَنْ تَخْشَى اللَّهَ حَتَّى تَحُولَ خَشْيَتُكَ بَيْنَكَ وَبَيْنَ مَعْصِيَتِهِ، فَتِلْكَ هِيَ الخَشْيَةُ.',
    englishText:
      'True reverent awe (al-khashyah) is that you fear Allāh until your awe stands as a barrier between you and disobeying Him—that alone is true khashyah.',
    source: 'Ḥilyat al-Awliyāʾ by Abū Nuʿaym (vol. 4, p. 276)',
    category: 'Reality of Khashyah',
  },
  {
    id: 'athar-49',
    speaker: 'Al-Fuḍayl ibn ʿIyāḍ',
    speakerTitle: 'Shaykh al-Islām and Worshipper of the Ḥaram (d. 187H)',
    arabicText:
      'عَلَيْكَ بِطَرِيقِ الهُدَى وَإِنْ قَلَّ السَّالِكُونَ، وَاجْتَنِبْ طَرِيقَ الرَّدَى وَإِنْ كَثُرَ الهَالِكُونَ.',
    englishText:
      'Keep to the path of guidance even though those who tread it are few, and beware of the path of ruin even though those who perish upon it are many.',
    source:
      'al-Iʿtiṣām by ash-Shāṭibī (vol. 1, p. 83) & Madārij as-Sālikīn by Ibn al-Qayyim (vol. 2, p. 171)',
    category: 'Truth Is Not Measured by Numbers',
  },
  {
    id: 'athar-50',
    speaker: 'Imām Mālik ibn Anas',
    speakerTitle: 'Imām of Dār al-Hijrah (d. 179H)',
    arabicText:
      'السُّنَّةُ سَفِينَةُ نُوحٍ، مَنْ رَكِبَهَا نَجَا، وَمَنْ تَخَلَّفَ عَنْهَا غَرِقَ.',
    englishText:
      'The Sunnah is the Ark of Nūḥ: whoever boards it is saved, and whoever stays behind from it drowns.',
    source:
      'Dhamm al-Kalām wa-Ahlihi by Abū Ismāʿīl al-Harawī (vol. 5, p. 81, no. 873)',
    category: 'Salvation in the Sunnah',
  },
  {
    id: 'athar-51',
    speaker: 'ʿAbdullāh ibn Masʿūd',
    speakerTitle: 'Companion of the Prophet ﷺ (d. 32H)',
    arabicText:
      'لَا يَزَالُ النَّاسُ بِخَيْرٍ مَا أَخَذُوا العِلْمَ عَنْ أَكَابِرِهِمْ وَعَنْ أُمَنَائِهِمْ وَعُلَمَائِهِمْ، فَإِذَا أَخَذُوهُ مِنْ صِغَارِهِمْ وَشِرَارِهِمْ هَلَكُوا.',
    englishText:
      'People will remain upon goodness so long as they take knowledge from their senior scholars, their trustworthy ones, and their people of learning; once they take it from the minor and the wicked among them, they will perish.',
    source:
      'al-Muʿjam al-Kabīr by aṭ-Ṭabarānī (vol. 9, p. 114, no. 8589) & Jāmiʿ Bayān al-ʿIlm wa-Faḍlihi by Ibn ʿAbd al-Barr (vol. 1, p. 418, no. 613)',
    category: 'Taking Knowledge from Senior Scholars',
  },
  {
    id: 'athar-52',
    speaker: 'Muḥammad ibn Sīrīn',
    speakerTitle: 'Imām of the Tābiʿīn in Baṣrah (d. 110H)',
    arabicText:
      'إِنَّ هَذَا العِلْمَ دِينٌ، فَانْظُرُوا عَمَّنْ تَأْخُذُونَ دِينَكُمْ.',
    englishText:
      'Indeed, this knowledge is religion, so look carefully from whom you take your religion.',
    source:
      'Muqaddimah Ṣaḥīḥ Muslim (ed. ʿAbd al-Bāqī, vol. 1, p. 14, Chapter: Clarifying that the Isnād is Part of the Religion)',
    category: 'Scrutinizing Teachers of Religion',
  },
  {
    id: 'athar-53',
    speaker: 'Ḥassān ibn ʿAṭiyyah',
    speakerTitle: 'Devout Imām of ash-Shām (d. ~120H)',
    arabicText:
      'مَا أَحْدَثَ قَوْمٌ بِدْعَةً فِي دِينِهِمْ إِلَّا نَزَعَ اللَّهُ مِنْ سُنَّتِهِمْ مِثْلَهَا، ثُمَّ لَمْ يُعِدْهَا إِلَيْهِمْ إِلَى يَوْمِ القِيَامَةِ.',
    englishText:
      'No people ever introduce an innovation into their religion except that Allāh strips away an equivalent Sunnah from them, and then does not restore it to them until the Day of Resurrection.',
    source:
      'Sunan ad-Dārimī (Muqaddimah, no. 98 / no. 99), Sharḥ Uṣūl Iʿtiqād Ahl as-Sunnah by al-Lālakāʾī (ed. al-Ghāmidī, vol. 1, p. 93, no. 129), & Ḥilyat al-Awliyāʾ by Abū Nuʿaym (vol. 6, p. 73)',
    category: 'Innovation Displaces the Sunnah',
  },
  {
    id: 'athar-54',
    speaker: 'ʿAbdullāh ibn Masʿūd',
    speakerTitle: 'Companion of the Prophet ﷺ (d. 32H)',
    arabicText:
      'اتَّبِعُوا وَلَا تَبْتَدِعُوا، فَقَدْ كُفِيتُمْ، وَكُلُّ بِدْعَةٍ ضَلَالَةٌ.',
    englishText:
      'Follow and do not innovate, for you have been sufficed—and every innovation is misguidance.',
    source:
      'Sunan ad-Dārimī (vol. 1, p. 288, no. 211), al-Ibānah al-Kubrā by Ibn Baṭṭah (no. 182), & Kitāb al-ʿIlm by Abū Khaythamah (p. 16, no. 54)',
    category: 'Sufficiency of the Sunnah',
  },
];

/**
 * Seeded PRNG for deterministic permutation per multi-month era.
 */
function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return function (): number {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const eraPermutationCache = new Map<number, number[]>();

function getEraPermutation(era: number, total: number): number[] {
  const cached = eraPermutationCache.get(era);
  if (cached) return cached;

  const seed = (era * 1664525 + 1013904223) >>> 0;
  const rand = seededRandom(seed);
  const arr = Array.from({ length: total }, (_, i) => i);

  // Full Fisher-Yates shuffle
  for (let i = total - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const temp = arr[i];
    arr[i] = arr[j];
    arr[j] = temp;
  }

  eraPermutationCache.set(era, arr);
  return arr;
}

/**
 * Computes the Julian Day Number for an exact, discrete calendar day.
 * Eliminates all timezone and Daylight Saving Time drift.
 */
function getCalendarDayNumber(date: Date): number {
  const y = date.getFullYear();
  const m = date.getMonth();
  const d = date.getDate();
  const a = Math.floor((14 - (m + 1)) / 12);
  const year = y + 4800 - a;
  const month = m + 1 + 12 * a - 3;
  return (
    d +
    Math.floor((153 * month + 2) / 5) +
    365 * year +
    Math.floor(year / 4) -
    Math.floor(year / 100) +
    Math.floor(year / 400) -
    32045
  );
}

/**
 * Returns a pseudo-random permutation of [0 ... total-1] seeded deterministically.
 */
function getPermutedIndex(dayNumber: number, total: number): number {
  if (total <= 1) return 0;
  const era = Math.floor(dayNumber / total);
  const offsetInEra = ((dayNumber % total) + total) % total;
  const perm = getEraPermutation(era, total);
  return perm[offsetInEra];
}

/**
 * Formats calendar date into a clean display header matching: "Tuesday, Oct. 13"
 */
export function formatAtharDate(date = new Date()): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = [
    'Jan.',
    'Feb.',
    'Mar.',
    'Apr.',
    'May',
    'June',
    'July',
    'Aug.',
    'Sept.',
    'Oct.',
    'Nov.',
    'Dec.',
  ];

  const dayName = days[date.getDay()];
  const monthName = months[date.getMonth()];
  const dayNum = date.getDate();

  return `${dayName}, ${monthName} ${dayNum}`;
}

/**
 * Returns the verified Athār for today deterministically based on calendar date.
 */
export function getDailyAthar(date = new Date()): DailyAthar {
  const dayNumber = getCalendarDayNumber(date);
  const index = getPermutedIndex(dayNumber, DAILY_ATHAR_LIST.length);
  return DAILY_ATHAR_LIST[index];
}

/**
 * Helper to retrieve a random verified Athār from the library (excluding current ID).
 */
export function getRandomNicheAthar(currentId?: string): DailyAthar {
  const candidates = DAILY_ATHAR_LIST.filter((a) => a.id !== currentId);
  if (candidates.length === 0) return DAILY_ATHAR_LIST[0];
  const randIdx = Math.floor(Math.random() * candidates.length);
  return candidates[randIdx];
}
