import { StructuredArticle } from '../../types/article';

export const SIX_IMAMS_ARTICLE: StructuredArticle = {
  basmalah: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
  title:
    'The Departures and Funerals of the Six Imāms of the Sunnah: A Verified Historical Account with *Takhrīj* and Critical Analysis',
  author: 'Abū Mundhir ar-Ruwāndī',
  publicationDate: '3 Rajab 1448 AH / 13 December 2026 CE',
  colophonDate: '3 Rajab 1448 AH (13 December 2026 CE)',
  sectionsLabel: 'Structured Contents',
  sectionsSublabel: '6 Imām Dossiers · Select an Imām to open his complete verified account',
  conclusionHeading: 'Concluding Reflection',
  introParagraphs: [
    'All praise is due to Allāh (*ʿAzza wa Jall*), the Lord of the worlds, who undertook the preservation of His Book and the Sunnah of His Messenger through upright, trustworthy carriers in every generation. May prayers and peace be upon His final Messenger, Muḥammad (ﷺ), upon his family, his Companions, and all those who tread their path in knowledge and righteous action until the Day of Recompense. To proceed:',
    'Know—may Allāh have mercy upon you—that among the greatest favors of Allāh (*ʿAzza wa Jall*) upon this *Ummah* is His raising of **the six towering Imāms of *Ḥadīth*—the compilers of *al-Kutub al-Sittah* (the Six Canonical Books):** al-Bukhārī, Muslim, Ibn Mājah, Abū Dāwūd, al-Tirmidhī, and al-Nasāʾī (*raḥimahumullāh*). Through their arduous journeys across the lands of Islām, their scrupulous scrutiny of narrators (*al-jarḥ wa al-taʿdīl*), and their compilation of the Prophetic traditions, the edifice of the Sunnah was safeguarded against the fabrications of liars and the distortions of the people of innovation.',
    'Yet just as the methodology (*manhaj*) of ***Ahl al-Sunnah wa al-Jamāʿah*** demands rigor and verification (*al-tathabbut*) in the transmission of the *ḥadīth* itself, **it likewise demands scrupulous honesty and precision when recounting the biographies, final hours, and funerals (*janāʾiz*) of its Imāms.** Over the centuries, popular preachers and later compilers have frequently blended verified eyewitness accounts with unattributed addenda (*ziyādāt mubhamah*), scribal corruptions (*taṣḥīfāt*), and disconnected anecdotes (*akhbār munqaṭiʿah*).',
    'Accordingly, what follows is a comprehensive historical monograph documenting the deaths and funerals of the Six Imāms based directly upon the primary biographical and *ḥadīth*-critical sources—foremost among them *Tārīkh Baghdād* of al-Khaṭīb al-Baghdādī, *Tārīkh Madīnat Dimashq* of Ibn ʿAsākir, *Tahdhīb al-Kamāl* of al-Mizzī, *Siyar Aʿlām al-Nubalāʾ* of al-Dhahabī, and *al-Tadwīn fī Akhbār Qazwīn* of al-Rāfiʿī.¹ In accordance with sound scholarly practice, weak, unestablished, or secondary reports that do not directly oppose authentic transmission have been included where relevant for historical completeness—**yet every such report has been explicitly isolated and declared weak, unattributed, or outweighed,** so that the reader remains upon clarity (*baṣīrah*) regarding what is truly established (*thābit*) and what is not.',
  ],
  introTable: {
    type: 'wide-table',
    title: 'Comparative Overview of the Six Imāms',
    headers: [
      'Imām',
      'Lifespan (AH)',
      'Verified Date of Death',
      'Lunar Age',
      'Place of Death / Burial',
      'Level of Preservation Regarding the *Janāzah*',
    ],
    rows: [
      [
        '**al-Bukhārī**',
        '194–256',
        'Sat. night, 1 Shawwāl 256 AH',
        '62 (minus 13 days)',
        'Khartank (near Samarqand)',
        'Extensive eyewitness deathbed, shrouding will, and burial accounts',
      ],
      [
        '**Muslim**',
        'ca. 204–261',
        'Sun. eve; buried Mon., 25 Rajab 261 AH',
        '55',
        'Naṣrābādh (outside Nīsābūr)',
        'Verified date and burial site; no detailed *janāzah* narrative; fatal date-eating link is unattributed',
      ],
      [
        '**Ibn Mājah**',
        '209–273',
        'Mon.; buried Tue., 22 Ramaḍān 273 AH',
        '64',
        'Qazwīn',
        'Verified prayer leader, named burial participants, and contemporary elegies',
      ],
      [
        '**Abū Dāwūd**',
        '202–275',
        'Fri., 16 Shawwāl 275 AH',
        '73',
        'Baṣrah (beside Sufyān al-Thawrī)',
        'Verified *ghusl* will, named washer, prayer leader, and burial site',
      ],
      [
        '**al-Tirmidhī**',
        'ca. 209–279',
        'Mon. night, 13 Rajab 279 AH',
        '~70',
        'Būgh (near Tirmidh)',
        'Terse chronological notices only; no authentic *janāzah* account survives',
      ],
      [
        '**al-Nasāʾī**',
        '215–303',
        'Mon., 13 Ṣafar 303 AH (most authentic)',
        '88',
        'Al-Ramlah, Palestine (disputed vs. Makkah)',
        'Verified Damascus assault report; burial location disputed; no detailed *janāzah* narrative',
      ],
    ],
  },
  sections: [
    {
      id: 'imam-1-bukhari',
      roman: 'I',
      title: 'Imām Abū ʿAbdillāh Muḥammad ibn Ismāʿīl al-Bukhārī (194–256 AH)',
      subtitle: 'Khartank · 1 Shawwāl 256 AH',
      blocks: [
        {
          type: 'subheading',
          text: 'The Final Ordeal (*Miḥnah*) and Supplication in Khartank',
        },
        {
          type: 'paragraph',
          text: 'The final chapter of **Imām al-Bukhārī’s** life was marked by severe trial—a pattern well known across the biographies of the Imāms of the Sunnah. Following the agitation that arose against him in Nīsābūr concerning the *lafẓ* issue involving Muḥammad ibn Yaḥyā al-Dhuhlī, al-Bukhārī returned to his native Bukhārā. There, the Ṭāhirid governor of Bukhārā, Khālid ibn Aḥmad al-Dhuhlī, sent word demanding that al-Bukhārī bring his *al-Jāmiʿ al-Ṣaḥīḥ* and *al-Tārīkh* to the governor’s residence so that he might read them privately to him and his children. **Al-Bukhārī refused to degrade sacred knowledge at the doors of rulers,** informing the messenger that if the governor sought knowledge, he ought to attend the mosque or the Imām’s home alongside the rest of the Muslims.²',
        },
        {
          type: 'paragraph',
          text: 'Incensed by this dignified refusal, the governor enlisted hostile figures—among them Ḥurayth ibn Abī al-Warqāʾ—who maligned al-Bukhārī’s creed by invoking the prior dispute in Nīsābūr and sought the ruler’s aid in expelling him from Bukhārā. Thus, the Imām of *Ahl al-Ḥadīth* was driven out of his homeland and took refuge with relatives in **Khartank**, a village situated two *farsakhs* from Samarqand.²',
        },
        {
          type: 'paragraph',
          text: 'It was there that **ʿAbd al-Quddūs ibn ʿAbd al-Jabbār al-Samarqandī** heard him supplicating in the stillness of the night after finishing his voluntary night prayer (*Qiyām al-Layl*):²',
        },
        {
          type: 'scripture',
          arabic: '«اللَّهُمَّ إِنَّهُ قَدْ ضَاقَتْ عَلَيَّ الْأَرْضُ بِمَا رَحُبَتْ، فَاقْبِضْنِي إِلَيْكَ.»',
          translation:
            '*“O Allāh, indeed the earth, despite its vastness, has grown strait upon me—so seize my soul unto You.”*²',
        },
        {
          type: 'paragraph',
          text: 'ʿAbd al-Quddūs recounted: **«فَمَا تَمَّ الشَّهْرُ حَتَّى مَاتَ، وَقَبْرُهُ بِخَرْتَنْكَ»** (*“The month did not reach its completion before he died, and his grave is in Khartank”*).²',
        },
        {
          type: 'subheading',
          text: 'Eyewitness Account of His Deathbed, Shrouding Will, and Burial',
        },
        {
          type: 'paragraph',
          text: 'The most detailed and reliable account of his passing was preserved by his longtime scribe and companion, **Muḥammad ibn Abī Ḥātim al-Warrāq**, directly from al-Bukhārī’s host in Khartank, **Abū Manṣūr Ghālib ibn Jibrīl**. When the people of Samarqand sent for al-Bukhārī to come and reside among them, he prepared for the journey. He put on his leather socks (*khuffayn*) and wrapped his turban (*taʿammama*). As he walked roughly twenty paces toward his riding beast—supported on one side by Ghālib ibn Jibrīl and on the other by a companion—his strength suddenly failed him. He asked them to release him, for he had grown weak:³',
        },
        {
          type: 'scripture',
          arabic:
            '«فَدَعَا بِدَعَوَاتٍ، ثُمَّ اضْطَجَعَ، فَقَضَى رَحِمَهُ اللَّهُ. فَسَالَ مِنْهُ الْعَرَقُ شَيْءٌ لَا يُوصَفُ، فَمَا سَكَنَ مِنْهُ الْعَرَقُ إِلَى أَنْ أَدْرَجْنَاهُ فِي ثِيَابِهِ. وَكَانَ فِيمَا قَالَ لَنَا وَأَوْصَى إِلَيْنَا: أَنْ كَفِّنُونِي فِي ثَلَاثَةِ أَثْوَابٍ بِيضٍ لَيْسَ فِيهَا قَمِيصٌ وَلَا عِمَامَةٌ، فَفَعَلْنَا ذَلِكَ.»',
          translation:
            '*“Then he uttered several supplications, lay down, and passed away—may Allāh have mercy upon him. Sweat poured forth from him to an indescribable extent, and the perspiration did not subside until we wrapped him in his burial cloths. Among that which he stated and willed to us was: ‘Shroud me in three white garments, containing neither a shirt (qamīṣ) nor a turban (ʿimāmah).’ So we carried that out.”*³',
        },
        {
          type: 'paragraph',
          text: 'Observe how even at the threshold of death, Imām al-Bukhārī adhered strictly to the exact wording of the authentic *ḥadīth* of ʿĀʾishah (*raḍiyallāhu ʿanhā*) that he himself had recorded in his *Ṣaḥīḥ* regarding the shrouding of the Messenger of Allāh (ﷺ) in three white Yemeni cotton garments with neither shirt nor turban.⁴',
        },
        {
          type: 'paragraph',
          text: 'As for the precise timing of his death and *janāzah*, **Ibn ʿAdī** narrated from **al-Ḥasan ibn al-Ḥusayn al-Bazzāz al-Bukhārī**:⁵',
        },
        {
          type: 'scripture',
          arabic:
            '«تُوُفِّيَ الْبُخَارِيُّ لَيْلَةَ السَّبْتِ لَيْلَةَ الْفِطْرِ عِنْدَ صَلَاةِ الْعِشَاءِ، وَدُفِنَ يَوْمَ الْفِطْرِ بَعْدَ صَلَاةِ الظُّهْرِ سَنَةَ سِتٍّ وَخَمْسِينَ وَمِائَتَيْنِ، وَعَاشَ اثْنَتَيْنِ وَسِتِّينَ سَنَةً إِلَّا ثَلَاثَةَ عَشَرَ يَوْمًا.»',
          translation:
            '*“Al-Bukhārī passed away on Saturday night—the eve of ʿĪd al-Fiṭr—at the time of the ʿIshāʾ prayer, and he was buried on the Day of al-Fiṭr after the Ẓuhr prayer in the year 256 AH. He lived sixty-two years less thirteen days.”*⁵',
        },
        {
          type: 'paragraph',
          text: 'Immediately following his burial, Abū Manṣūr Ghālib ibn Jibrīl witnessed an extraordinary *karāmah* that persisted for days:⁶',
        },
        {
          type: 'scripture',
          arabic:
            '«فَلَمَّا دَفَنَّاهُ فَاحَ مِنْ تُرَابِ قَبْرِهِ رَائِحَةٌ غَالِيَةٌ أَطْيَبُ مِنَ الْمِسْكِ، فَدَامَ ذَلِكَ أَيَّامًا، ثُمَّ عَلَتْ سَوَارٍ بِيضٌ فِي السَّمَاءِ مُسْتَطِيلَةٌ بِحِذَاءِ قَبْرِهِ، فَجَعَلَ النَّاسُ يَخْتَلِفُونَ وَيَتَعَجَّبُونَ. وَأَمَّا التُّرَابُ فَإِنَّهُمْ كَانُوا يَرْفَعُونَ عَنِ الْقَبْرِ حَتَّى ظَهَرَ الْقَبْرُ، وَلَمْ نَكُنْ نَقْدِرُ عَلَى حِفْظِ الْقَبْرِ بِالْحُرَّاسِ، وَغُلِبْنَا عَلَى أَنْفُسِنَا، فَنَصَبْنَا عَلَى الْقَبْرِ خَشَبًا مُشَبَّكًا لَمْ يَكُنْ أَحَدٌ يَقْدِرُ عَلَى الْوُصُولِ إِلَى الْقَبْرِ.»',
          translation:
            '*“When we buried him, a rich fragrance more pleasant than musk wafted from the soil of his grave and continued for days. Thereafter, elongated white columns ascended into the sky directly aligned above his grave, and the people kept coming and going in amazement. As for the soil, they kept lifting earth away from the grave until the grave itself began to appear, and we were unable to protect it even with watchmen; being overwhelmed, we erected a latticed wooden barrier over the grave so that no one could reach it.”*⁶',
        },
        {
          type: 'paragraph',
          text: 'Muḥammad ibn Abī Ḥātim al-Warrāq appended a poignant historical detail regarding this faithful host:⁶',
        },
        {
          type: 'scripture',
          arabic:
            '«وَلَمْ يَعِشْ أَبُو مَنْصُورٍ غَالِبُ بْنُ جِبْرِيلَ بَعْدَهُ إِلَّا الْقَلِيلَ، وَأَوْصَى أَنْ يُدْفَنَ إِلَى جَنْبِهِ.»',
          translation:
            '*“Abū Manṣūr Ghālib ibn Jibrīl lived only a brief time after him, and he willed that he be buried alongside him.”*⁶',
        },
        {
          type: 'paragraph',
          text: 'The site of Khartank near Samarqand remains marked to this day. It ought to be noted, however, in keeping with the Sunnah that Imām al-Bukhārī spent his entire life compiling and defending, that the monumental domes and structures erected over the site in later centuries are the work of subsequent generations—whereas the Imām himself left this world upon the austere simplicity of the Prophetic Sunnah, and his hosts erected only a temporary wooden lattice to stop the common folk from scooping away the earth of his grave.',
        },
        {
          type: 'callout',
          variant: 'takhrij',
          title: '*Takhrīj* and Critical Evaluation',
          blocks: [
            {
              type: 'paragraph',
              text: '**Authentic Status:** The reports of ʿAbd al-Quddūs al-Samarqandī (the *duʿāʾ*),² Ghālib ibn Jibrīl via al-Warrāq (the deathbed, shrouding will, and fragrance),³,⁶ and al-Ḥasan ibn al-Ḥusayn al-Bazzāz (the exact date and timing)⁵ are all **established (*thābit* / *ṣaḥīḥ*)** through direct contemporary eyewitness chains.',
            },
          ],
        },
        {
          type: 'callout',
          variant: 'caution',
          title: 'Secondary, Dream, and Outweighed Reports (Clarified)',
          blocks: [
            {
              type: 'ordered-list',
              items: [
                {
                  number: 1,
                  title: '**Righteous Dreams (*al-Ruʾyā al-Ṣāliḥah*) — Clean Chains, Non-Probative in *Sharīʿah*:**',
                  subItems: [
                    'Muḥammad ibn Muḥammad ibn Makkī al-Jurjānī narrated from ʿAbd al-Wāḥid ibn Ādam al-Ṭawāwīsī that he saw the Prophet (ﷺ) in a dream standing with a group of his Companions. Upon greeting him and asking why he was standing there, the Prophet (ﷺ) replied: **«أَنْتَظِرُ مُحَمَّدَ بْنَ إِسْمَاعِيلَ الْبُخَارِيَّ»** (*“I am waiting for Muḥammad ibn Ismāʿīl al-Bukhārī”*). Days later, news of al-Bukhārī’s death arrived, and upon checking, it corresponded to the exact hour of the dream.⁷',
                    'Similarly, Muḥammad ibn Abī Ḥātim narrated from Abū Dharr that he saw a deceased scholar, Muḥammad ibn Ḥātim al-Khulqānī, in a dream and inquired about Abū ʿAbdillāh al-Bukhārī; the man pointed upward toward the sky so high that he nearly fell backward from the elevation to which he gestured.⁷',
                    '*Methodological Clarification:* Both accounts are recorded with named chains in *Siyar Aʿlām al-Nubalāʾ*⁷ and do not oppose any authentic narration. Nevertheless, **the scholars of *Ahl al-Sunnah* emphasize that dreams are at most *mubashshirāt* (glad tidings)** that bring comfort to the believers; no legal ruling (*ḥukm sharʿī*) or definitive *ʿaqīdah* claim is built upon them.',
                  ],
                },
                {
                  number: 2,
                  title: '**A Conflicting / Outweighed Minority Report (Rejected Against Eyewitness Testimony):**',
                  subItems: [
                    'Khalaf ibn Muḥammad al-Khayyām narrated from Muhayb ibn Sulaym al-Karmīnī: **«مَاتَ عِنْدَنَا الْبُخَارِيُّ لَيْلَةَ عِيدِ الْفِطْرِ سَنَةَ سِتٍّ وَخَمْسِينَ، وَقَدْ بَلَغَ اثْنَتَيْنِ وَسِتِّينَ سَنَةً، وَكَانَ فِي بَيْتٍ وَحْدَهُ، فَوَجَدْنَاهُ لَمَّا أَصْبَحَ وَهُوَ مَيِّتٌ»** (*“Al-Bukhārī died among us on the eve of ʿĪd al-Fiṭr in the year 256, having reached sixty-two years; he was alone in a house, and when morning broke we found him dead”*).⁸',
                    '*Clarification:* Although this report agrees on the night and year, its claim that he died alone contradicts the detailed eyewitness testimony of his direct host Ghālib ibn Jibrīl, who physically supported him and witnessed his passing. **Scholars therefore give decisive preponderance (*tarjīḥ*) to Ghālib’s account** and treat al-Karmīnī’s detail as mistaken (*marjūḥ*).',
                  ],
                },
                {
                  number: 3,
                  title: '**A Late Fifth-Century Grave-Visit Anecdote (Caution Required):**',
                  subItems: [
                    'In *Siyar*, al-Dhahabī also records via Abū ʿAlī al-Ghassānī ← Abū al-Fatḥ Naṣr ibn al-Ḥasan al-Saktī al-Samarqandī (who arrived in Valencia in 464 AH) that during a severe drought in Samarqand, a pious man advised the *qāḍī* to take the people out to the grave of Imām al-Bukhārī to pray for rain.⁹',
                    '*Clarification:* This report dates nearly two centuries after al-Bukhārī’s death and is unrelated to his *janāzah*. More importantly, **intentionally traveling to graves to seek rain (*al-istisqāʾ ʿinda al-qubūr*) is contrary to the established Sunnah** of the Prophet (ﷺ) and his Companions, who performed *Ṣalāt al-Istisqāʾ* in the open *muṣallā* and never sought rain at the grave of the Prophet (ﷺ) himself. It is mentioned solely so that students do not mistake its appearance in biographical literature for an approved *sharʿī* precedent.',
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'imam-2-muslim',
      roman: 'II',
      title: 'Imām Abū al-Ḥusayn Muslim ibn al-Ḥajjāj al-Nīsābūrī (ca. 204–261 AH)',
      subtitle: 'Naṣrābādh · 25 Rajab 261 AH',
      blocks: [
        {
          type: 'subheading',
          text: 'Final Years, Death, and Burial in Naṣrābādh',
        },
        {
          type: 'paragraph',
          text: '**Imām Muslim** (*raḥimahullāh*)—the compiler of the second most authentic book after the Book of Allāh—spent his final years in Nīsābūr, steadfastly loyal to his teacher Imām al-Bukhārī even after the dispute with Muḥammad ibn Yaḥyā al-Dhuhlī generated intense social pressure against anyone who maintained ties with al-Bukhārī.',
        },
        {
          type: 'paragraph',
          text: 'Only five years after the passing of his *Shaykh*, Imām Muslim departed this world at the age of **fifty-five**. The precise historical record of his death and burial was preserved by al-Ḥākim al-Nīsābūrī from the senior Nīsābūrian *ḥāfiẓ* **Abū ʿAbdillāh Muḥammad ibn Yaʿqūb ibn al-Akhram**:¹⁰',
        },
        {
          type: 'scripture',
          arabic:
            '«تُوُفِّيَ مُسْلِمُ بْنُ الْحَجَّاجِ رَحِمَهُ اللَّهُ عَشِيَّةَ يَوْمِ الْأَحَدِ، وَدُفِنَ يَوْمَ الِاثْنَيْنِ لِخَمْسٍ بَقِينَ مِنْ رَجَبٍ سَنَةَ إِحْدَى وَسِتِّينَ وَمِائَتَيْنِ، وَهُوَ ابْنُ خَمْسٍ وَخَمْسِينَ سَنَةً.»',
          translation:
            '*“Muslim ibn al-Ḥajjāj—may Allāh have mercy upon him—passed away on Sunday evening, and he was buried on Monday, with five nights remaining in Rajab [25 Rajab] of the year 261 AH, at the age of fifty-five years.”*¹⁰',
        },
        {
          type: 'paragraph',
          text: 'He was buried in **Naṣrābādh**—situated at the head of Maydān Ziyād on the outskirts of Nīsābūr.¹⁰',
        },
        {
          type: 'subheading',
          text: 'The Overnight *Mudhākarah* and the “Basket of Dates”',
        },
        {
          type: 'paragraph',
          text: 'Among the most renowned narrations attached to Imām Muslim’s final days is the report transmitted by al-Ḥākim ← Abū al-Faḍl Muḥammad ibn Ibrāhīm ← **Aḥmad ibn Salamah** (Imām Muslim’s intimate student and scholarly companion):¹¹',
        },
        {
          type: 'scripture',
          arabic:
            '«عُقِدَ لِمُسْلِمٍ مَجْلِسٌ لِلْمُذَاكَرَةِ، فَذُكِرَ لَهُ حَدِيثٌ لَمْ يَعْرِفْهُ، فَانْصَرَفَ إِلَى مَنْزِلِهِ — وَكَانَ الْوَقْتُ لَيْلًا — وَأَوْقَدَ السِّرَاجَ وَقَالَ لِمَنْ فِي الدَّارِ: لَا يَدْخُلَنَّ أَحَدٌ مِنْكُمْ هَذَا الْبَيْتَ، فَقِيلَ لَهُ: أُهْدِيَتْ لَنَا سَلَّةٌ فِيهَا تَمْرٌ، فَقَالَ: قَدِّمُوهَا إِلَيَّ، فَقَدَّمُوهَا إِلَيْهِ، فَكَانَ يَطْلُبُ الْحَدِيثَ وَيَأْخُذُ تَمْرَةً تَمْرَةً يَمْضُغُهَا، فَأَصْبَحَ وَقَدْ فَنِيَ التَّمْرُ وَوَجَدَ الْحَدِيثَ.»',
          translation:
            '*“A scholarly review session (mudhākarah) was convened for Muslim, and a ḥadīth was mentioned to him that he did not recognize. He departed to his house—it being night—lit the lamp, and instructed those in the household: ‘Let none of you enter this room.’ It was said to him: ‘A basket containing dates has been gifted to us.’ He said: ‘Bring it to me.’ So they placed it before him. He continued searching for the ḥadīth while taking one date after another and chewing it, until morning broke—by which time the dates were finished and he had found the ḥadīth.”*¹¹',
        },
        {
          type: 'callout',
          variant: 'takhrij',
          title: '*Takhrīj* and Critical Evaluation',
          blocks: [
            {
              type: 'paragraph',
              text: '**What Is Established:** Both his exact date and location of burial (via Ibn al-Akhram)¹⁰ and Aḥmad ibn Salamah’s account of his intense overnight devotion to locating a single Prophetic *ḥadīth*¹¹ are **reliably transmitted** across the primary classical biographical sources.',
            },
          ],
        },
        {
          type: 'callout',
          variant: 'caution',
          title: 'What Is Weak / Unestablished (Clarified)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Immediately following Aḥmad ibn Salamah’s narration, the classical sources append a short sentence:¹²',
            },
            {
              type: 'scripture',
              arabic: '«زَادَ غَيْرُهُ: فَكَانَ ذَلِكَ سَبَبَ مَوْتِهِ.»',
              translation: '*“Someone else added: ‘And that was the cause of his death.’”*¹²',
            },
            {
              type: 'paragraph',
              text: 'Observe the scrupulous precision of the early *ḥuffāẓ*: they refused to merge this ending silently into Aḥmad ibn Salamah’s connected chain, explicitly isolating it with **«zāda ghayruhu»** (*“someone else added”*). Because this unnamed narrator is completely unknown (*mubham*), **the claim that eating the basket of dates caused Imām Muslim’s death is weak (*ḍaʿīf*) and historically unestablished.** While it does not contradict his verified death date or burial site—and is thus cited by biographers as a secondary remark—it cannot be asserted as established fact. Moreover, **no authentic eyewitness description of Imām Muslim’s *janāzah* procession or prayer leader has reached us** in the classical corpus.',
            },
          ],
        },
      ],
    },
    {
      id: 'imam-3-ibn-majah',
      roman: 'III',
      title: 'Imām Abū ʿAbdillāh Muḥammad ibn Yazīd ibn Mājah al-Qazwīnī (209–273 AH)',
      subtitle: 'Qazwīn · 22 Ramaḍān 273 AH',
      blocks: [
        {
          type: 'subheading',
          text: 'Death, Named *Janāzah* Participants, and Local Qazwīnī Elegies',
        },
        {
          type: 'paragraph',
          text: '**Imām Ibn Mājah** (*raḥimahullāh*)—master of *ḥadīth*, *tafsīr*, and history, and the preeminent scholar of Qazwīn—passed away in his native city at the age of **sixty-four**. Unlike Imām Muslim and Imām al-Tirmidhī, the local historical chronicles of Qazwīn preserved the exact sequence of his funeral and the names of the relatives who prayed over him and lowered him into the grave:¹³',
        },
        {
          type: 'scripture',
          arabic:
            '«تُوُفِّيَ يَوْمَ الِاثْنَيْنِ، وَدُفِنَ يَوْمَ الثُّلَاثَاءِ، لِثَمَانٍ بَقِينَ مِنْ شَهْرِ رَمَضَانَ سَنَةَ ثَلَاثٍ وَسَبْعِينَ وَمِائَتَيْنِ، وَصَلَّى عَلَيْهِ أَخُوهُ أَبُو بَكْرٍ، وَتَوَلَّى دَفْنَهُ أَخَوَاهُ أَبُو بَكْرٍ وَأَبُو عَبْدِ اللَّهِ، وَابْنُهُ عَبْدُ اللَّهِ.»',
          translation:
            '*“He died on Monday and was buried on Tuesday, with eight nights remaining in the month of Ramaḍān [22 Ramaḍān] of the year 273 AH. His brother Abū Bakr led the funeral prayer over him, and those who oversaw his burial were his two brothers Abū Bakr and Abū ʿAbdillāh, together with his son ʿAbdullāh.”*¹³',
        },
        {
          type: 'paragraph',
          text: 'His passing left a profound void in the scholarly life of Qazwīn. The local poet and scholar **Muḥammad ibn al-Aswad al-Qazwīnī** eulogized him in a celebrated couplet preserved in the city’s annals:¹⁴',
        },
        {
          type: 'scripture',
          arabic: '«لَقَدْ أَوْهَى دَعَائِمَ عَرْشِ عِلْمٍ — وَضَعْضَعَ رُكْنَهُ فَقْدُ ابْنِ مَاجَهْ»',
          translation:
            '*“Indeed, the loss of Ibn Mājah has enfeebled the pillars of a throne of knowledge, and shaken its very cornerstone.”*¹⁴',
        },
        {
          type: 'paragraph',
          text: 'Al-Rāfiʿī likewise notes in *al-Tadwīn fī Akhbār Qazwīn* that **Yaḥyā ibn Zakariyyā al-Ṭarāʾifī** composed an elegy mourning his departure.¹⁴',
        },
        {
          type: 'callout',
          variant: 'takhrij',
          title: '*Takhrīj*, Manuscript Variants, and Weak Minority Notices',
          blocks: [
            {
              type: 'list',
              items: [
                {
                  text: '**Clarification of Name Variant:** Whereas *Tahdhīb al-Kamāl* records the second brother who assisted in lowering him into the grave by the *kunyah* Abū ʿAbdillāh,¹³ al-Rāfiʿī’s *al-Tadwīn* identifies him as **Abū Muḥammad al-Ḥasan**—which accords with al-Dhahabī’s notice elsewhere in *Siyar* documenting his brother Abū Muḥammad al-Ḥasan ibn Yazīd ibn Mājah al-Qazwīnī narrating *ḥadīth* in Baghdād around the year 280 AH.¹⁴',
                },
                {
                  text: '**Weak / Outweighed Minority Date (Clarified):** A minor report cited in some biographical notices places Ibn Mājah’s death in 275 AH. **Imām al-Dhahabī mentions it only to set it aside decisively,** stating: **«وَالْأَوَّلُ أَصَحُّ»** (*“The first [273 AH] is more authentic”*).¹⁵ Beyond these verified local notices, no elaborate deathbed speeches or miraculous funeral occurrences are established in the early sources.',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'imam-4-abu-dawud',
      roman: 'IV',
      title: 'Imām Abū Dāwūd Sulaymān ibn al-Ashʿath al-Sijistānī (202–275 AH)',
      subtitle: 'Baṣrah · 16 Shawwāl 275 AH',
      blocks: [
        {
          type: 'subheading',
          text: 'Relocation to Baṣrah and His Deathbed *Ghusl* Will',
        },
        {
          type: 'paragraph',
          text: '**Imām Abū Dāwūd** (*raḥimahullāh*)—one of the noblest students of Imām Aḥmad ibn Ḥanbal, concerning whom Ibrāhīm al-Ḥarbī and Muḥammad ibn Isḥāq al-Ṣāghānī declared, **«أُلِينَ لِأَبِي دَاوُدَ الْحَدِيثُ كَمَا أُلِينَ لِدَاوُدَ الْحَدِيدُ»** (*“Ḥadīth was made pliable for Abū Dāwūd just as iron was made pliable for Dāwūd”*)—spent his concluding years in **Baṣrah**.¹⁶',
        },
        {
          type: 'paragraph',
          text: 'The reason for his settling there underscores his immense standing in the *Ummah*. While he resided in Baghdād, the Abbasid regent and heir apparent, **Amīr Abū Aḥmad al-Muwaffaq**, visited his home immediately after the *Maghrib* prayer. When Abū Dāwūd asked what had brought the prince at such an hour, al-Muwaffaq presented three requests—the first of which was:¹⁶',
        },
        {
          type: 'scripture',
          arabic:
            '«تَنْتَقِلُ إِلَى الْبَصْرَةِ فَتَتَّخِذَهَا وَطَنًا، لِيَرْحَلَ إِلَيْكَ طَلَبَةُ الْعِلْمِ، فَتَعْمُرَ بِكَ، فَإِنَّهَا قَدْ خَرِبَتْ، وَانْقَطَعَ عَنْهَا النَّاسُ، لِمَا جَرَى عَلَيْهَا مِنْ مِحْنَةِ الزَّنْجِ.»',
          translation:
            '*“That you relocate to Baṣrah and take it as your residence, so that the students of knowledge may journey to you and the city may be revived through you; for indeed it has been laid waste and people have ceased traveling to it due to what befell it from the calamity of the Zanj.”*¹⁶',
        },
        {
          type: 'paragraph',
          text: 'Abū Dāwūd agreed to resettle in Baṣrah—**while firmly declining al-Muwaffaq’s request to hold a segregated private class for the prince’s sons apart from ordinary students,** declaring that all people are equal in knowledge.¹⁶',
        },
        {
          type: 'paragraph',
          text: 'He remained in Baṣrah teaching the Sunnah until he passed away at the age of **seventy-three** on **Friday, 16 Shawwāl 275 AH**.¹⁷ Even on his deathbed, his devotion to the exact Sunnah of the *Salaf* shone forth in a remarkable testament concerning his ritual washing (*al-ghusl*):¹⁷',
        },
        {
          type: 'scripture',
          arabic:
            '«وَأَوْصَى أَنْ يُغَسِّلَهُ الْحَسَنُ بْنُ الْمُثَنَّى، فَإِنِ اتَّفَقَ وَإِلَّا نَظَرُوا فِي كِتَابِ سُلَيْمَانَ بْنِ حَرْبٍ عَنْ حَمَّادِ بْنِ زَيْدٍ فِي الْغُسْلِ فَعَمِلُوا بِهِ.»',
          translation:
            '*“He willed that al-Ḥasan ibn al-Muthannā should wash him; if that came about [well and good], and if not, then they should look into the book of Sulaymān ibn Ḥarb narrated from Ḥammād ibn Zayd concerning ritual washing (al-ghusl), and act strictly in accordance with it.”*¹⁷',
        },
        {
          type: 'subheading',
          text: 'The *Janāzah* and Burial Beside Imām Sufyān al-Thawrī',
        },
        {
          type: 'paragraph',
          text: 'His will was honored: **al-Ḥasan ibn al-Muthannā** washed his body on Friday, **ʿAbbās ibn ʿAbd al-Wāḥid al-Hāshimī** led the *janāzah* prayer over him, and he was buried in Baṣrah **directly alongside the grave of Imām Sufyān al-Thawrī** (*raḥimahullāh*, d. 161 AH)—a fitting proximity between two great guardians of the Prophetic Sunnah.¹⁷',
        },
        {
          type: 'callout',
          variant: 'takhrij',
          title: '*Takhrīj* and Critical Evaluation',
          blocks: [
            {
              type: 'list',
              items: [
                {
                  text: '**Authentic Status:** Recorded directly through Abū Dāwūd’s foremost student and questioner, **Abū ʿUbayd Muḥammad ibn ʿAlī al-Ājurrī**, who stated: **«مَاتَ لِأَرْبَعَ عَشْرَةَ بَقِينَ مِنْ شَوَّالٍ سَنَةَ خَمْسٍ وَسَبْعِينَ وَمِائَتَيْنِ»** (*“He died with fourteen nights remaining in Shawwāl 275 AH”*—corresponding to 16 Shawwāl in a thirty-day month, or 15 Shawwāl in a twenty-nine-day month, which explains the minor one-day variation found in some manuals). **The entire account is established (*thābit*)** with contemporary transmission.¹⁷',
                },
                {
                  text: '**Note on Absence of Weak Embellishments:** Unlike several other Imāms, the early record of Abū Dāwūd’s death is remarkably free of fabricated *karāmāt* or later legendary accretions—an austerity that mirrors the sobriety of his *Sunan* and his adherence to the *Salaf*.',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'imam-5-tirmidhi',
      roman: 'V',
      title: 'Imām Abū ʿĪsā Muḥammad ibn ʿĪsā al-Tirmidhī (ca. 209–279 AH)',
      subtitle: 'Būgh (near Tirmidh) · 13 Rajab 279 AH',
      blocks: [
        {
          type: 'subheading',
          text: 'Final Years, Blindness, and Passing in Būgh',
        },
        {
          type: 'paragraph',
          text: '**Imām al-Tirmidhī** (*raḥimahullāh*)—the foremost student of Imām al-Bukhārī in *ʿilal al-ḥadīth* (hidden defects of narrations) and author of *al-Jāmiʿ*—spent his final years in blindness, devotion, and teaching. It is essential here to correct a common misconception: some later writers claimed that al-Tirmidhī was born blind (*wulida akmahan*). **Imām al-Dhahabī decisively refutes this weak report,** stating:¹⁸',
        },
        {
          type: 'scripture',
          arabic: '«وَالصَّحِيحُ أَنَّهُ أُضِرَّ فِي كِبَرِهِ بَعْدَ رِحْلَتِهِ وَكِتَابَتِهِ الْعِلْمَ.»',
          translation:
            '*“What is authentic is that he lost his sight in his old age, after his scholarly journeys and his writing down of knowledge.”*¹⁸',
        },
        {
          type: 'paragraph',
          text: 'Indeed, a poignant contemporary report transmitted via al-Ḥākim from **ʿUmar ibn ʿAlak** (rendered as ʿImrān ibn ʿAllān in *Tahdhīb al-Tahdhīb*) connects his loss of sight to his intense grief and weeping:¹⁹',
        },
        {
          type: 'scripture',
          arabic:
            '«مَاتَ الْبُخَارِيُّ، فَلَمْ يُخَلِّفْ بِخُرَاسَانَ مِثْلَ أَبِي عِيسَى فِي الْعِلْمِ وَالْحِفْظِ وَالْوَرَعِ وَالزُّهْدِ؛ بَكَى حَتَّى عَمِيَ، وَبَقِيَ ضَرِيرًا سِنِينَ.»',
          translation:
            '*“Al-Bukhārī died, and he left behind none in Khurāsān like Abū ʿĪsā in knowledge, memorization, scrupulousness, and asceticism; he wept until he became blind, and remained sightless for years.”*¹⁹',
        },
        {
          type: 'paragraph',
          text: 'He passed away on **Monday night, 13 Rajab 279 AH**, having reached approximately **seventy years of age**, in the village of **Būgh**—a dependency of Tirmidh situated at a distance of roughly six *farsakhs* from the city (in present-day southern Uzbekistan).²⁰',
        },
        {
          type: 'callout',
          variant: 'caution',
          title: 'Clarification of Weak / Minority Notices & Historical Candor',
          blocks: [
            {
              type: 'ordered-list',
              items: [
                {
                  number: 1,
                  title: '**The Minority Year (275 AH):**',
                  text: 'Both al-Samʿānī and Ibn Khallikān note a minority report placing his death in Būgh in the year 275 AH (and a still weaker notice placing it in Tirmidh itself in 279 AH). However, **the overwhelming consensus of *ḥadīth* historians—led by Ghunjār and al-Dhahabī—establishes Monday night, 13 Rajab 279 AH, in Būgh.**²⁰',
                },
                {
                  number: 2,
                  title: '**The Claim of Congenital Blindness:**',
                  text: 'Mentioned by some later compilers without *isnād* and **explicitly rejected by al-Dhahabī** as inconsistent with his documented travels, writing of manuscripts, and firsthand examination of scholars’ texts.¹⁸',
                },
                {
                  number: 3,
                  title: '**Absence of *Janāzah* Reports & Warning Against Confusion:**',
                  text: '**No authentic eyewitness report of Imām al-Tirmidhī’s deathbed words or funeral procession has survived in primary sources.** Furthermore, students of history must take care not to confuse **Imām Abū ʿĪsā Muḥammad ibn ʿĪsā al-Tirmidhī** (d. 279 AH, the Imām of *al-Sunan*, buried in Būgh/Sherabad) with **Abū ʿAbdillāh Muḥammad ibn ʿAlī al-Ḥakīm al-Tirmidhī** (d. ca. 320 AH, the *Ṣūfī* author whose mausoleum stands in Termez)—a confusion that frequently causes unverified tales and misattributed photographs to circulate in modern writings.',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'imam-6-nasai',
      roman: 'VI',
      title: 'Imām Abū ʿAbd al-Raḥmān Aḥmad ibn Shuʿayb al-Nasāʾī (215–303 AH)',
      subtitle: 'Al-Ramlah, Palestine · 13 Ṣafar 303 AH',
      blocks: [
        {
          type: 'subheading',
          text: 'Final Departure from Egypt and the Ordeal in Damascus',
        },
        {
          type: 'paragraph',
          text: '**Imām al-Nasāʾī** (*raḥimahullāh*)—the foremost *ḥāfiẓ* at the turn of the third century (**«لَمْ يَكُنْ أَحَدٌ فِي رَأْسِ الثَّلَاثِمِائَةِ أَحْفَظَ مِنَ النَّسَائِيِّ»**)²¹—was renowned for his rigorous *isnād* criticism, his adherence to fasting the fast of Prophet Dāwūd (*ʿalayhi al-salām*) (fasting every alternate day), and his personal bravery in military expeditions (*al-fidāʾ*) alongside the Muslim governors.',
        },
        {
          type: 'paragraph',
          text: 'In **Dhū al-Qaʿdah 302 AH**, at the advanced age of **eighty-eight**, he departed Egypt—where he had resided and taught for decades—and traveled to Damascus. At that time, Damascus still harbored pockets of fierce hostility toward ʿAlī ibn Abī Ṭālib (*raḍiyallāhu ʿanhu*) (*naṣb*), and al-Nasāʾī had authored *Khaṣāʾiṣ Amīr al-Muʾminīn ʿAlī ibn Abī Ṭālib* hoping to guide the people of Damascus to honor ʿAlī as required by the Sunnah.²¹',
        },
        {
          type: 'paragraph',
          text: 'Upon entering the mosque of Damascus, a hostile faction confronted him regarding Muʿāwiyah ibn Abī Sufyān (*raḍiyallāhu ʿanhu*). Two distinct wordings of his exchange are preserved in the primary biographical works:',
        },
        {
          type: 'ordered-list',
          items: [
            {
              number: 1,
              title: '**The Narration of Ibn Mandah ← Ḥamzah al-ʿUqbī al-Miṣrī (a direct student of al-Nasāʾī):**',
              scripture: {
                arabic:
                  '«أَنَّ النَّسَائِيَّ خَرَجَ مِنْ مِصْرَ فِي آخِرِ عُمُرِهِ إِلَى دِمَشْقَ، فَسُئِلَ بِهَا عَنْ مُعَاوِيَةَ وَمَا جَاءَ فِي فَضَائِلِهِ، فَقَالَ: أَلَا يَرْضَى رَأْسًا بِرَأْسٍ حَتَّى يُفَضَّلَ؟ قَالَ: فَمَا زَالُوا يَدْفَعُونَ فِي حِضْنَيْهِ حَتَّى أُخْرِجَ مِنَ الْمَسْجِدِ، ثُمَّ حُمِلَ إِلَى مَكَّةَ فَتُوُفِّيَ بِهَا.»',
                translation:
                  '*“Al-Nasāʾī departed Egypt at the end of his life for Damascus, where he was asked about Muʿāwiyah and what has been narrated regarding his virtues. He replied: ‘Is he not content to come out even (raʾsan bi-raʾsin), that he must be given superiority?’ So they continued shoving and striking him in his two flanks (ḥiḍnayhi) until he was driven out of the mosque; then he was carried to Makkah and died there.”*²¹',
              },
            },
            {
              number: 2,
              title: '**The Parallel Narration Regarding *Faḍāʾil al-Ṣaḥābah*:**',
              text: 'In another transmission cited by al-Dhahabī and Ibn ʿAsākir,²² when he compiled *Faḍāʾil al-Ṣaḥābah* and read it publicly, a questioner asked: *“Will you not bring forth the virtues of Muʿāwiyah?”* Al-Nasāʾī—applying his extreme strictness in *isnād* verification—replied:',
              scripture: {
                arabic: '«أَيُّ شَيْءٍ أُخْرِجُ؟ حَدِيثَ: اللَّهُمَّ لَا تُشْبِعْ بَطْنَهُ!»',
                translation:
                  '*“What shall I bring forth? The ḥadīth: ‘O Allāh, do not fill his belly!’?”*²²',
              },
            },
          ],
        },
        {
          type: 'paragraph',
          text: '**Scholarly Balance on This Exchange:** Imām al-Dhahabī comments upon this with exemplary ***Ahl al-Sunnah* fairness (*inṣāf*):** on the one hand, he defends the Companion Muʿāwiyah (*raḍiyallāhu ʿanhu*) by pointing out that this very *ḥadīth* is in truth a virtue (*manqabah*) for Muʿāwiyah, in light of the authentic supplication of the Prophet (ﷺ) in *Ṣaḥīḥ Muslim*: **«اللَّهُمَّ إِنَّمَا أَنَا بَشَرٌ، فَأَيُّ الْمُسْلِمِينَ لَعَنْتُهُ أَوْ سَبَبْتُهُ فَاجْعَلْهُ لَهُ زَكَاةً وَرَحْمَةً»** (*“O Allāh, I am only a human being; so whichever Muslim I have cursed or rebuked, make that a means of purification and mercy for him”*).²³ On the other hand, **scholars clear Imām al-Nasāʾī of any accusation of *Rafḍ*,** recognizing him as a great Sunnī Imām whose severity stemmed from his high *isnād* threshold coupled with his opposition to Damascene *Nawāṣib*—while still acknowledging that his remark regarding Muʿāwiyah fell short of the balanced honor afforded to all Companions by *Ahl al-Sunnah*.',
        },
        {
          type: 'callout',
          variant: 'caution',
          title: 'Exposing a Famous Scribal Corruption (*Taṣḥīf*)',
          blocks: [
            {
              type: 'paragraph',
              text: 'A widespread error circulated in popular talks and late compilations claims that the Damascene mob trampled “his testicles” (**«فِي خُصْيَتَيْهِ»**). Examination of the earliest authoritative biographical manuscripts—Ibn ʿAsākir’s *Tārīkh Madīnat Dimashq*, al-Mizzī’s *Tahdhīb al-Kamāl*, and al-Dhahabī’s *Siyar Aʿlām al-Nubalāʾ*—demonstrates that **the authentic preserved wording is «فِي حِضْنَيْهِ» (*in his two sides / flanks*).**²⁴ The variant **«خُصْيَتَيْهِ»** appears only in much later works (such as *Shadharāt al-Dhahab*) and represents an unmistakable **scribal dot-corruption (*taṣḥīf*)** of the Arabic consonantal skeleton **حِضْنَيْهِ** into **خُصْيَتَيْهِ**. Thus, attributing that detail to the authentic record is erroneous.',
            },
          ],
        },
        {
          type: 'subheading',
          text: 'The Three Classical Accounts of His Death and Burial — And al-Dhahabī’s *Tarjīḥ*',
        },
        {
          type: 'paragraph',
          text: 'Because al-Nasāʾī was carried away in a severely weakened condition after the assault (which Abū Nuʿaym likewise describes as leading to his death while being transported), three classical authorities transmitted differing reports regarding his final destination and date of passing:',
        },
        {
          type: 'ordered-list',
          items: [
            {
              number: 1,
              title: '**Abū Saʿīd ibn Yūnus (*Tārīkh Miṣr*) — The Most Authentic Account:**',
              scripture: {
                arabic:
                  '«خَرَجَ مِنْ مِصْرَ فِي شَهْرِ ذِي الْقَعْدَةِ مِنْ سَنَةِ اثْنَتَيْنِ وَثَلَاثِمِائَةٍ، وَتُوُفِّيَ بِفِلَسْطِينَ فِي يَوْمِ الِاثْنَيْنِ لِثَلَاثَ عَشْرَةَ خَلَتْ مِنْ صَفَرٍ سَنَةَ ثَلَاثٍ [وَثَلَاثِمِائَةٍ].»',
                translation:
                  '*“He departed from Egypt in the month of Dhū al-Qaʿdah of the year 302 AH, and passed away in Palestine [specifically al-Ramlah] on Monday, 13 Ṣafar 303 AH.”*²⁵',
              },
            },
            {
              number: 2,
              title: '**Imām al-Dāraquṭnī — Secondary / Outweighed Classical Account:**',
              scripture: {
                arabic:
                  '«خَرَجَ حَاجًّا فَامْتُحِنَ بِدِمَشْقَ، وَأَدْرَكَ الشَّهَادَةَ، فَقَالَ: احْمِلُونِي إِلَى مَكَّةَ. فَحُمِلَ وَتُوُفِّيَ بِهَا، وَهُوَ مَدْفُونٌ بَيْنَ الصَّفَا وَالْمَرْوَةِ، وَكَانَتْ وَفَاتُهُ فِي شَعْبَانَ سَنَةَ ثَلَاثٍ وَثَلَاثِمِائَةٍ.»',
                translation:
                  '*“He set out for Ḥajj, was tried in Damascus, and attained martyrdom. He said: ‘Carry me to Makkah.’ So he was carried there and passed away in it, and he is buried between al-Ṣafā and al-Marwah; his death occurred in Shaʿbān 303 AH.”*²⁶',
              },
            },
            {
              number: 3,
              title: '**Muḥammad ibn Isḥāq al-Iṣbahānī (via al-Ḥākim):**',
              text: 'Reports that after a lifetime of devotion and *jihād*, he continued upon that path **«إِلَى أَنِ اسْتُشْهِدَ بِدِمَشْقَ مِنْ جِهَةِ الْخَوَارِجِ»** (*“until he attained martyrdom in Damascus at the hands of the Khawārij”*—used here in the broader sense for extremist anti-ʿAlid agitators).²⁷',
            },
          ],
        },
        {
          type: 'callout',
          variant: 'takhrij',
          title: 'Al-Dhahabī’s Critical Verdict',
          blocks: [
            {
              type: 'paragraph',
              text: 'Imām al-Dhahabī evaluates these reports with decisive clarity. Following Ibn Mandah’s statement that he was carried to Makkah, al-Dhahabī interjects: **«كَذَا قَالَ، وَصَوَابُهُ: إِلَى الرَّمْلَةِ»** (*“Thus he stated, yet what is correct is: to al-Ramlah”*).²⁵ And immediately upon citing Abū Saʿīd ibn Yūnus’s date of **Monday, 13 Ṣafar 303 AH, in Palestine**, al-Dhahabī delivers his verdict:',
            },
            {
              type: 'scripture',
              arabic:
                '«قُلْتُ: هَذَا أَصَحُّ؛ فَإِنَّ ابْنَ يُونُسَ حَافِظٌ يَقِظٌ، وَقَدْ أَخَذَ عَنِ النَّسَائِيِّ، وَهُوَ بِهِ عَارِفٌ.»',
              translation:
                '*“I say: This is more authentic (aṣaḥḥ); for indeed Ibn Yūnus is an alert ḥāfiẓ who took knowledge directly from al-Nasāʾī and was intimately acquainted with him.”*²⁵',
            },
            {
              type: 'paragraph',
              text: 'Hence, while al-Dāraquṭnī’s report of his burial between al-Ṣafā and al-Marwah in Shaʿbān 303 AH stems from a towering Imām and is legitimately cited in biographical literature, **it is outweighed (*marjūḥ*) by the eyewitness Egyptian record of Ibn Yūnus,** who directly knew al-Nasāʾī and documented his departure and death with exactness. As for the specific details of Imām al-Nasāʾī’s *janāzah* prayer—who washed him or who led the prayer—**nothing authenticated has been preserved in the primary sources.**',
            },
          ],
        },
      ],
    },
  ],
  conclusionParagraphs: [
    'When one reflects upon the departures of these six luminaries—**al-Bukhārī** expiring in exile while insisting upon three simple white burial cloths in conformity with the Sunnah; **Muslim** spending his nights consumed in the verification of a single Prophetic narration; **Ibn Mājah** lowered into the earth by his brothers and son amidst the grief of Qazwīn; **Abū Dāwūd** bequeathing a classical treatise on *al-ghusl* so that not a single movement over his lifeless body would depart from the way of the *Salaf*; **al-Tirmidhī** passing away in quiet village obscurity after years of blindness and devotion; and **al-Nasāʾī** departing this world in al-Ramlah after suffering physical assault in his eighty-eighth year—**one perceives a unified portrait of men who lived solely for the preservation of the Prophetic revelation and departed without worldly pomp.**',
    'We ask Allāh (*ʿAzza wa Jall*) by His Most Beautiful Names and Lofty Attributes to shower His vast mercy upon these six noble Imāms, to reward them on behalf of Islām and the Muslims with the finest of rewards, to elevate their ranks in *Jannat al-Firdaws*, and to keep us steadfast upon the Book and the Sunnah according to the understanding of the Righteous Predecessors until we meet Him. And Allāh (*ʿAzza wa Jall*) knows best.',
  ],
  endnotes: [
    {
      number: 1,
      text: 'Primary biographical and *ḥadīth*-critical corpus consulted across this monograph: al-Khaṭīb al-Baghdādī, *Tārīkh Baghdād*; Ibn ʿAsākir, *Tārīkh Madīnat Dimashq*; al-Mizzī, *Tahdhīb al-Kamāl fī Asmāʾ al-Rijāl*; al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ*; and ʿAbd al-Karīm al-Rāfiʿī, *al-Tadwīn fī Akhbār Qazwīn*.',
    },
    {
      number: 2,
      text: 'Al-Khaṭīb al-Baghdādī, *Tārīkh Baghdād*; al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ*, Vol. 12, pp. 466–467; Ibn Ḥajar al-ʿAsqalānī, *Hady al-Sārī* (including the ordeal with the governor of Bukhārā and the report of ʿAbd al-Quddūs ibn ʿAbd al-Jabbār al-Samarqandī regarding al-Bukhārī’s supplication in Khartank).',
    },
    {
      number: 3,
      text: 'Al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ*, Vol. 12, pp. 467–468; al-Khaṭīb al-Baghdādī, *Tārīkh Baghdād*; Ibn Ḥajar, *Hady al-Sārī* (narrated via Muḥammad ibn Abī Ḥātim al-Warrāq directly from Abū Manṣūr Ghālib ibn Jibrīl).',
    },
    {
      number: 4,
      text: '*Ṣaḥīḥ al-Bukhārī*, *Kitāb al-Janāʾiz* (the authentic narration of ʿĀʾishah, *raḍiyallāhu ʿanhā*, regarding the shrouding of the Messenger of Allāh ﷺ in three white Yemeni cotton garments with neither shirt nor turban).',
    },
    {
      number: 5,
      text: 'Al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ*, Vol. 12, p. 467; al-Khaṭīb al-Baghdādī, *Tārīkh Baghdād* (narrated via Ibn ʿAdī from al-Ḥasan ibn al-Ḥusayn al-Bazzāz al-Bukhārī).',
    },
    {
      number: 6,
      text: 'Al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ*, Vol. 12, pp. 468–469; Ibn Ḥajar, *Hady al-Sārī* (eyewitness report of Abū Manṣūr Ghālib ibn Jibrīl via Muḥammad ibn Abī Ḥātim al-Warrāq on the fragrance from the grave, the wooden lattice, and Ghālib’s will to be buried beside him).',
    },
    {
      number: 7,
      text: 'Al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ*, Vol. 12, pp. 467–468 (dream narrations of ʿAbd al-Wāḥid ibn Ādam al-Ṭawāwīsī via Muḥammad ibn Muḥammad ibn Makkī al-Jurjānī, and of Abū Dharr via Muḥammad ibn Abī Ḥātim).',
    },
    {
      number: 8,
      text: 'Al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ*, Vol. 12, pp. 466–469 (outweighed minority report of Muhayb ibn Sulaym al-Karmīnī via Khalaf ibn Muḥammad al-Khayyām).',
    },
    {
      number: 9,
      text: 'Al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ*, Vol. 12, p. 469 (fifth-century report via Abū ʿAlī al-Ghassānī ← Abū al-Fatḥ Naṣr ibn al-Ḥasan al-Saktī al-Samarqandī, who arrived in Valencia in 464 AH).',
    },
    {
      number: 10,
      text: 'Al-Khaṭīb al-Baghdādī, *Tārīkh Baghdād*, Vol. 13, p. 103; Ibn al-Jawzī, *al-Muntaẓam*, Vol. 12, p. 172; Ibn al-Ṣalāḥ, *Ṣiyānat Ṣaḥīḥ Muslim*; al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ* (via al-Ḥākim al-Nīsābūrī ← Abū ʿAbdillāh Muḥammad ibn Yaʿqūb ibn al-Akhram).',
    },
    {
      number: 11,
      text: 'Al-Khaṭīb al-Baghdādī, *Tārīkh Baghdād*, Vol. 13, p. 103; Ibn al-Ṣalāḥ, *Ṣiyānat Ṣaḥīḥ Muslim*; al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ*; Ibn Ḥajar, *Tahdhīb al-Tahdhīb*, Vol. 4, p. 67 (*ṭ. al-Risālah*) (via al-Ḥākim ← Abū al-Faḍl Muḥammad ibn Ibrāhīm ← Aḥmad ibn Salamah).',
    },
    {
      number: 12,
      text: 'Al-Khaṭīb al-Baghdādī, *Tārīkh Baghdād*, Vol. 13, p. 103; Ibn al-Jawzī, *al-Muntaẓam*, Vol. 12, p. 172; Ibn Ḥajar, *Tahdhīb al-Tahdhīb*, Vol. 4, p. 67 (*ṭ. al-Risālah*) (explicitly isolating the unattributed addendum with «زَادَ غَيْرُهُ» — “someone else added”).',
    },
    {
      number: 13,
      text: 'Abū Yaʿlā al-Khalīlī, *al-Irshād*; al-Mizzī, *Tahdhīb al-Kamāl*; Ibn Khallikān, *Wafayāt al-Aʿyān*, Vol. 4, p. 279; al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ*, Vol. 13, pp. 279–280.',
    },
    {
      number: 14,
      text: 'ʿAbd al-Karīm al-Rāfiʿī, *al-Tadwīn fī Akhbār Qazwīn*, Vol. 2, p. 51; al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ*, Vol. 13, p. 280 (preserving the elegies of Muḥammad ibn al-Aswad al-Qazwīnī and Yaḥyā ibn Zakariyyā al-Ṭarāʾifī, and identifying his brother as Abū Muḥammad al-Ḥasan ibn Yazīd ibn Mājah).',
    },
    {
      number: 15,
      text: 'Al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ*, Vol. 13, pp. 279–280 (rejecting the minority date of 275 AH with the verdict: «وَالْأَوَّلُ أَصَحُّ» — “The first [273 AH] is more authentic”).',
    },
    {
      number: 16,
      text: 'Al-Khaṭīb al-Baghdādī, *Tārīkh Baghdād*, Vol. 9, pp. 57–60; Ibn ʿAsākir, *Tārīkh Madīnat Dimashq*, Vol. 7, p. 547; al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ*, Vol. 13, pp. 203–221 (statements of Ibrāhīm al-Ḥarbī and al-Ṣāghānī, and the visit of Amīr Abū Aḥmad al-Muwaffaq).',
    },
    {
      number: 17,
      text: 'Al-Khaṭīb al-Baghdādī, *Tārīkh Baghdād*, Vol. 9, pp. 57–60 (via Abū ʿUbayd Muḥammad ibn ʿAlī al-Ājurrī); Ibn ʿAsākir, *Tārīkh Dimashq*, Vol. 7, p. 547; al-Mizzī, *Tahdhīb al-Kamāl*; al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ*, Vol. 13, pp. 203–221; Ibn Kathīr, *al-Bidāyah wa al-Nihāyah*, Vol. 11, p. 59; Ibn Raslān, *Sharḥ Sunan Abī Dāwūd*.',
    },
    {
      number: 18,
      text: 'Al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ*, Vol. 13, pp. 270–277; al-Dhahabī, *Tadhkirat al-Ḥuffāẓ*, Vol. 2, p. 634 (refuting the unattributed claim of congenital blindness).',
    },
    {
      number: 19,
      text: 'Al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ*, Vol. 13, pp. 270–277 (via al-Ḥākim ← ʿUmar ibn ʿAlak); Ibn Ḥajar, *Tahdhīb al-Tahdhīb*, Vol. 9, p. 389 (rendered as ʿImrān ibn ʿAllān).',
    },
    {
      number: 20,
      text: 'Abū ʿAbdillāh Muḥammad ibn Aḥmad Ghunjār, *Tārīkh Bukhārā*; al-Idrīsī, *Tārīkh Samarqand*; al-Samʿānī, *al-Ansāb* (under *al-Būghī*); Ibn Khallikān, *Wafayāt al-Aʿyān*, Vol. 4, p. 278; al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ*, Vol. 13, pp. 270–277; *Tadhkirat al-Ḥuffāẓ*, Vol. 2, p. 634.',
    },
    {
      number: 21,
      text: 'Ibn ʿAsākir, *Tārīkh Madīnat Dimashq*, Vol. 71, p. 175; al-Mizzī, *Tahdhīb al-Kamāl*, Vol. 1, p. 339; al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ*, Vol. 14, pp. 129–132 (including the narration of Ibn Mandah ← Ḥamzah al-ʿUqbī al-Miṣrī).',
    },
    {
      number: 22,
      text: 'Al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ*, Vol. 14, p. 129; Ibn ʿAsākir, *Tārīkh Madīnat Dimashq*, Vol. 71, p. 175.',
    },
    {
      number: 23,
      text: '*Ṣaḥīḥ Muslim*, no. 2600; cited by al-Dhahabī in *Siyar Aʿlām al-Nubalāʾ*, Vol. 14, p. 129.',
    },
    {
      number: 24,
      text: 'Ibn ʿAsākir, *Tārīkh Madīnat Dimashq*, Vol. 71, p. 175; al-Mizzī, *Tahdhīb al-Kamāl*, Vol. 1, p. 339; al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ*, Vol. 14, p. 132 (preserving «فِي حِضْنَيْهِ», in contrast to the late *taṣḥīf* in *Shadharāt al-Dhahab*).',
    },
    {
      number: 25,
      text: 'Abū Saʿīd ibn Yūnus, *Tārīkh Miṣr*, cited and authenticated as *aṣaḥḥ* by al-Dhahabī in *Siyar Aʿlām al-Nubalāʾ*, Vol. 14, pp. 132–133.',
    },
    {
      number: 26,
      text: 'Imām al-Dāraquṭnī, cited in al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ*, Vol. 14, pp. 132–133 (secondary / outweighed account of burial in Makkah in Shaʿbān 303 AH).',
    },
    {
      number: 27,
      text: 'Muḥammad ibn Isḥāq al-Iṣbahānī (via al-Ḥākim), cited in al-Dhahabī, *Siyar Aʿlām al-Nubalāʾ*, Vol. 14, pp. 131–132.',
    },
  ],
};
