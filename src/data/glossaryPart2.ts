import { GlossaryTerm } from '../types/glossary';

/**
 * Part 2: Sects & Groups, Manhaj, Uṣūl al-Fiqh, Fiqh, Tafsīr, Heart-Softeners & General
 */
export const GLOSSARY_PART_2: GlossaryTerm[] = [
  // =========================================================================
  // SECTS & GROUPS — CLASSICAL HERESIOGRAPHY
  // =========================================================================
  {
    id: 'jahmi',
    term: 'Al-Jahmiyyah',
    arabic: 'الجَهْمِيَّة',
    transliteration: 'al-Jahmiyyah (sg. Jahmī)',
    linguisticRoot: 'Attributed to Jahm ibn Ṣafwān (executed 128H)',
    category: 'Sects & Groups',
    definition:
      'The destructive theological sect founded by Jahm ibn Ṣafwān (student of al-Jaʿd ibn Dirham), characterized by four grave heresies: total negation of Allāh’s Names and Attributes (taʿṭīl), claiming the Qurʾān is created, extreme Irjāʾ (reducing faith to bare mental cognition), and absolute fatalism (jabr) alongside claiming Paradise and Hell will eventually perish.',
    quote:
      '“We narrate the sayings of the Jews and Christians, yet we cannot even bring ourselves to repeat the sayings of the Jahmiyyah.”',
    quoteAttribution: 'Imām ʿAbdullāh ibn al-Mubārak (d. 181H)',
    context:
      'Over five hundred scholars of the Salaf declared the pure Jahmiyyah outside the fold of Islām, and Imām Aḥmad, al-Bukhārī, Ibn Abī Ḥātim, and ad-Dārimī authored entire refutations against them.',
    aliases: ['jahmi', 'jahmiyyah', 'jahmite', 'jahmites', 'jahm'],
    relatedTerms: ['muattilah', 'bain-min-khalqih', 'jabriyyah', 'murjiah'],
    source: 'Khalq Afʿāl al-ʿIbād, al-Bukhārī (d. 256H), p. 11; ar-Radd ʿalā az-Zanādiqah wal-Jahmiyyah, Imām Aḥmad (d. 241H)',
  },
  {
    id: 'muattilah',
    term: 'Al-Muʿaṭṭilah',
    arabic: 'المُعَطِّلَة',
    transliteration: 'al-Muʿaṭṭilah',
    linguisticRoot: 'ع-ط-ل — those who strip bare or negate',
    category: 'Sects & Groups',
    definition:
      'An umbrella term for every sect that denies or empties Allāh’s Attributes of their real meanings—ranging from total negators (Jahmiyyah and Bāṭiniyyah) to partial negators (Muʿtazilah, Kullābiyyah, Ashʿariyyah, and Māturīdiyyah).',
    quote:
      '“Whoever negates what Allāh has affirmed for Himself has fallen into taʿṭīl, even if he calls his negation ‘transcendence’ (tanzīh).”',
    quoteAttribution: 'Imām Ibn Khuzaymah (d. 311H)',
    context:
      'The Salaf consistently balanced their refutations between the Muʿaṭṭilah on one extreme and the Mushabbihah on the other.',
    aliases: ['muattilah', 'mu\'attilah', 'muattila', 'muʿaṭṭilah'],
    relatedTerms: ['tatil', 'jahmi', 'mutazilah', 'mushabbihah-mujassimah'],
    source: 'Kitāb at-Tawḥīd, Ibn Khuzaymah (d. 311H), 1/26; an-Nūniyyah, Ibn al-Qayyim',
  },
  {
    id: 'mutazilah',
    term: 'Al-Muʿtazilah',
    arabic: 'المُعْتَزِلَة',
    transliteration: 'al-Muʿtazilah',
    linguisticRoot: 'ع-ز-ل — those who withdrew / seceded',
    category: 'Sects & Groups',
    definition:
      'A rationalist kalām sect originating when Wāṣil ibn ʿAṭāʾ withdrew from the study circle of al-Ḥasan al-Baṣrī (d. 110H). Built upon five invented “principles,” they negated Allāh’s Attributes, claimed the Qurʾān was created, denied the believers seeing Allāh, denied al-Qadar in human deeds, claimed major sinners dwell eternally in Hell, and instigated the Miḥnah against Imām Aḥmad.',
    quote:
      '“Wāṣil has withdrawn (iʿtazala) from us!” — whence they were named al-Muʿtazilah.',
    quoteAttribution: 'al-Ḥasan al-Baṣrī (d. 110H)',
    context:
      'During the caliphates of al-Maʾmūn, al-Muʿtaṣim, and al-Wāthiq, Muʿtazilī judges imprisoned and flogged scholars of Ahl as-Sunnah who refused to declare the Qurʾān created.',
    aliases: ['mutazilah', 'mu\'tazilah', 'mutazilites', 'muʿtazilah'],
    relatedTerms: ['kalam', 'qadariyyah', 'waqifah', 'ruyah'],
    source: 'al-Farq bayna al-Firaq, al-Baghdādī (d. 429H), p. 114; Tārīkh Baghdād, al-Khaṭīb al-Baghdādī, 4/415',
  },
  {
    id: 'kullabiyyah',
    term: 'Al-Kullābiyyah',
    arabic: 'الكُلَّابِيَّة',
    transliteration: 'al-Kullābiyyah',
    linguisticRoot: 'Attributed to ʿAbdullāh ibn Saʿīd ibn Kullāb (d. ~241H)',
    category: 'Sects & Groups',
    definition:
      'The precursor school to Ashʿarism founded by Ibn Kullāb, who sought to refute the Muʿtazilah using their own Aristotelian premises. He affirmed Allāh’s Essential Attributes yet denied His voluntary Attributes of Action (ṣifāt ikhtiyāriyyah), inventing the doctrine of “kalām nafsī” (that Allāh’s Speech is an eternal silent meaning without letters or voice, while the recited Arabic Qurʾān is merely a created expression of it).',
    quote:
      '“Beware of Ibn Kullāb and his companions, for their speech about the Qurʾān is an innovation unknown to the Salaf.”',
    quoteAttribution: 'Imām Aḥmad ibn Ḥanbal (d. 241H)',
    context:
      'Tracing Ashʿarī kalām back to Ibn Kullāb reveals why the early Imāms (including Imām Aḥmad, al-Bukhārī, and Ibn Khuzaymah) refuted its core premises decades before Abū al-Ḥasan al-Ashʿarī was even born.',
    aliases: ['kullabiyyah', 'ibn kullab', 'kullabis', 'kullābiyyah'],
    relatedTerms: ['ashariyyah', 'sifat-dhatiyyah-filiyyah', 'lafziyyah', 'kalam'],
    source: 'Darʾ Taʿāruḍ al-ʿAql wan-Naql, Ibn Taymiyyah (d. 728H), 2/6–12; Siyar Aʿlām an-Nubalāʾ, adh-Dhahabī, 11/174',
  },
  {
    id: 'ashariyyah',
    term: 'Al-Ashʿariyyah',
    arabic: 'الأَشْعَرِيَّة',
    transliteration: 'al-Ashʿariyyah',
    linguisticRoot: 'Attributed to Abū al-Ḥasan al-Ashʿarī (d. 324H)',
    category: 'Sects & Groups',
    definition:
      'A prominent kalām school tracing itself to Abū al-Ḥasan al-Ashʿarī’s middle Kullābī phase (prior to his final return to the creed of Imām Aḥmad in “al-Ibānah” and “Maqālāt al-Islāmiyyīn”). Later Ashʿarīs (al-Juwaynī, al-Ghazālī, ar-Rāzī) affirmed only seven Attributes by reason while subjecting the remaining Attributes (Istiwāʾ, Hands, Face, Nuzūl, Mercy) to figurative taʾwīl or tafwīḍ al-maʿnā.',
    quote:
      '“Our statement which we hold and our religion which we profess is holding fast to the Book of our Lord, the Sunnah of our Prophet ﷺ, and what is narrated from the Companions, Tābiʿīn, and Imāms of Ḥadīth—and that which Abū ʿAbdillāh Aḥmad ibn Ḥanbal stated, we state.”',
    quoteAttribution: 'Abū al-Ḥasan al-Ashʿarī (d. 324H)',
    context:
      'Distinguishing Abū al-Ḥasan’s final Sunni phase from the philosophical kalām of later Ashʿarīs (al-mutaʾakhkhirūn) is key to accurate historical analysis.',
    aliases: ['ashariyyah', 'ash\'ariyyah', 'asharis', 'asharite', 'ashʿariyyah'],
    relatedTerms: ['kullabiyyah', 'maturidiyyah', 'tafwid', 'tawil'],
    source: 'al-Ibānah ʿan Uṣūl ad-Diyānah, Abū al-Ḥasan al-Ashʿarī (d. 324H), p. 20; Majmūʿ al-Fatāwā, 4/72',
  },
  {
    id: 'maturidiyyah',
    term: 'Al-Māturīdiyyah',
    arabic: 'المَاتُرِيدِيَّة',
    transliteration: 'al-Māturīdiyyah',
    linguisticRoot: 'Attributed to Abū Manṣūr al-Māturīdī (d. 333H)',
    category: 'Sects & Groups',
    definition:
      'A Transoxanian scholastic kalām school closely aligned with Ashʿarism in applying taʾwīl to most Attributes of Allāh and affirming kalām nafsī, while differing from Ashʿarīs by affirming an eighth attribute (at-Takwīn—creating), upholding a form of rational good and evil, and adopting the definition of faith known as Irjāʾ al-Fuqahāʾ (excluding bodily deeds from the essence of īmān).',
    quote:
      '“Īmān is speech and action; it increases with obedience and decreases with disobedience.”',
    quoteAttribution: 'Consensus of the Salaf, reported by Imām ash-Shāfiʿī (d. 204H) & al-Bukhārī (d. 256H)',
    context:
      'Historically spread predominantly among later Ḥanafī jurists, though Imām Abū Ḥanīfah himself preceded the philosophical kalām of al-Māturīdī by nearly two centuries.',
    aliases: ['maturidiyyah', 'maturidis', 'maturidi', 'māturīdiyyah'],
    relatedTerms: ['ashariyyah', 'murjiah', 'kalam'],
    source: 'Kitāb at-Tawḥīd, al-Māturīdī; Sharḥ Uṣūl Iʿtiqād, al-Lālakāʾī (d. 418H), no. 1593',
  },
  {
    id: 'karramiyyah',
    term: 'Al-Karrāmiyyah',
    arabic: 'الكَرَّامِيَّة',
    transliteration: 'al-Karrāmiyyah',
    linguisticRoot: 'Attributed to Muḥammad ibn Karrām as-Sijistānī (d. 255H)',
    category: 'Sects & Groups',
    definition:
      'A Khurāsānī sect known for two major deviations: (1) crude corporealism (tajsīm), openly calling Allāh a “body” (jism) in a literal created sense; and (2) an extreme form of Irjāʾ holding that īmān is solely verbal confession of the tongue—meaning even a hypocrite (munāfiq) who disbelieves in his heart is technically a believer in this world.',
    quote:
      '“No one among the Imāms of the Sunnah ever spoke of Allāh as a ‘body’ (jism), nor reduced faith to mere speech of the tongue without belief of the heart.”',
    quoteAttribution: 'Shaykh al-Islām Ibn Taymiyyah (d. 728H)',
    context:
      'Ashʿarī polemicists frequently conflate Ahl as-Sunnah with the Karrāmiyyah; in reality, Ahl as-Sunnah strictly reject calling Allāh a jism and affirm neither the innovated term nor its corporeal meaning.',
    aliases: ['karramiyyah', 'karramis', 'karrāmiyyah'],
    relatedTerms: ['mushabbihah-mujassimah', 'murjiah', 'tamthil'],
    source: 'al-Milal wan-Niḥal, ash-Shahrastānī (d. 548H), 1/108; Kitāb al-Īmān, Ibn Taymiyyah, p. 122',
  },
  {
    id: 'khawarij',
    term: 'Al-Khawārij',
    arabic: 'الخَوَارِج',
    transliteration: 'al-Khawārij',
    linguisticRoot: 'خ-ر-ج — those who rebel and exit obedience',
    category: 'Sects & Groups',
    definition:
      'The earliest schismatic sect in Islām, who rebelled against the fourth Caliph ʿAlī ibn Abī Ṭālib (may Allāh be pleased with him) after the arbitration at Ṣiffīn. Their defining doctrines are declaring Muslims disbelievers (takfīr) on account of major sins, asserting that major sinners abide eternally in Hell, and legitimizing armed rebellion and bloodshed against Muslim rulers and communities.',
    quote:
      '“There will emerge at the end of time people young in age and foolish in mind; they will speak with the best words of creation, yet they will pass out of Islām just as an arrow passes through hunted game.”',
    quoteAttribution: 'Ṣaḥīḥ al-Bukhārī (no. 3611) & Ṣaḥīḥ Muslim (no. 1066)',
    context:
      'The Prophet ﷺ also described them as “the dogs of the Hellfire” (Musnad Aḥmad, no. 19130; Sunan Ibn Mājah, no. 173), demonstrating that intense outward worship without prophetic knowledge does not protect from deviance.',
    aliases: ['khawarij', 'kharijites', 'kharijite', 'khawārij'],
    relatedTerms: ['haruriyyah', 'murjiah', 'shafaah'],
    source: 'Ṣaḥīḥ al-Bukhārī, no. 3611; Kitāb ash-Sharīʿah, al-Ājurrī (d. 360H), 1/325–345',
  },
  {
    id: 'haruriyyah',
    term: 'Al-Ḥarūriyyah',
    arabic: 'الحَرُورِيَّة',
    transliteration: 'al-Ḥarūriyyah',
    linguisticRoot: 'Named after Ḥarūrāʾ, a village near Kūfah',
    category: 'Sects & Groups',
    definition:
      'The original vanguard of the Khawārij who encamped at the town of Ḥarūrāʾ outside Kūfah in 37H after seceding from the army of ʿAlī ibn Abī Ṭālib, chanting “Lā ḥukma illā lillāh” (Judgement belongs to none but Allāh). Ibn ʿAbbās famously debated them there, causing several thousand to repent before the remainder were defeated at Nahrawān.',
    quote:
      '“A word of truth by which falsehood is intended!”',
    quoteAttribution: 'ʿAlī ibn Abī Ṭālib (d. 40H), replying to their slogan',
    context:
      'In Ṣaḥīḥ al-Bukhārī (no. 321), ʿĀʾishah (may Allāh be pleased with her) rebuked a woman asking why a menstruating woman makes up fasting but not prayer: “Are you a Ḥarūriyyah?”—indicating their harsh literalism divorced from Sunnah.',
    aliases: ['haruriyyah', 'haruri', 'ḥarūriyyah'],
    relatedTerms: ['khawarij', 'sunnah'],
    source: 'Ṣaḥīḥ Muslim, no. 1066; Ṣaḥīḥ al-Bukhārī, no. 321; al-Mustadrak, al-Ḥākim, 2/150',
  },
  {
    id: 'murjiah',
    term: 'Al-Murjiʾah',
    arabic: 'المُرْجِئَة',
    transliteration: 'al-Murjiʾah (and Irjāʾ)',
    linguisticRoot: 'ر-ج-أ — to defer, postpone, set aside',
    category: 'Sects & Groups',
    definition:
      'Sects that “deferred” (exclude) bodily deeds from the reality of Īmān, claiming faith neither increases nor decreases and that sins do not harm faith. They span several tiers: from the extreme Jahmiyyah and Karrāmiyyah to the Murjiʾah of the jurists (Murjiʾat al-Fuqahāʾ), who still affirmed that sins merit punishment yet erred in excluding actions from the definition of Īmān.',
    quote:
      '“The Murjiʾah are the Jews of the Qiblah.”',
    quoteAttribution: 'Ibrāhīm an-Nakhaʿī (d. 96H) & Saʿīd ibn Jubayr (d. 95H)',
    context:
      'Ahl as-Sunnah uphold the middle path between the Khawārij and Murjiʾah: Īmān is conviction of the heart, speech of the tongue, and actions of the limbs—increasing with obedience and decreasing with sin.',
    aliases: ['murjiah', 'murji\'ah', 'murjia', 'irja', 'irjaa', 'murjiʾah'],
    relatedTerms: ['khawarij', 'jahmi', 'karramiyyah', 'maturidiyyah'],
    source: 'as-Sunnah, ʿAbdullāh ibn Aḥmad (d. 290H), no. 634; Kitāb al-Īmān, Ibn Taymiyyah, pp. 139–162',
  },
  {
    id: 'qadariyyah',
    term: 'Al-Qadariyyah',
    arabic: 'القَدَرِيَّة',
    transliteration: 'al-Qadariyyah',
    linguisticRoot: 'ق-د-ر — named for their denial of al-Qadar',
    category: 'Sects & Groups',
    definition:
      'The sect that denied Allāh’s Pre-decree (al-Qadar), first appearing late in the era of the Companions through Maʿbad al-Juhanī in Baṣrah. Its early extremists denied even Allāh’s prior knowledge of events, while its later heirs (the Muʿtazilah) claimed humans create their own actions independently of Allāh’s Will and Creation—effectively positing countless creators alongside Allāh.',
    quote:
      '“Inform them that I am free of them and they are free of me; by the One by Whom ʿAbdullāh ibn ʿUmar swears, if one of them possessed gold the size of Mount Uḥud and spent it in charity, Allāh would not accept it from him until he believes in al-Qadar.”',
    quoteAttribution: 'ʿAbdullāh ibn ʿUmar (d. 73H), Ṣaḥīḥ Muslim (no. 8)',
    context:
      'In Sunan Abī Dāwūd (no. 4691), they are termed “the Magians (Majūs) of this Ummah” because, like Zoroastrians who posited two creators (of good and evil), Qadarīs make Allāh creator of good and humans creators of evil.',
    aliases: ['qadariyyah', 'qadariyya', 'qadarites'],
    relatedTerms: ['maratib-qadar', 'jabriyyah', 'mutazilah'],
    source: 'Ṣaḥīḥ Muslim, no. 8; Kitāb al-Qadar, al-Firyābī (d. 301H), no. 210',
  },
  {
    id: 'jabriyyah',
    term: 'Al-Jabriyyah',
    arabic: 'الجَبْرِيَّة',
    transliteration: 'al-Jabriyyah',
    linguisticRoot: 'ج-ب-ر — compulsion, coercion',
    category: 'Sects & Groups',
    definition:
      'The fatalist extreme opposite the Qadariyyah, championed by Jahm ibn Ṣafwān, asserting that human beings possess no genuine will, power, or choice whatsoever—comparing man to a feather blown helplessly by the wind. This falsehood undermines moral accountability and turns Allāh’s commands and punishments into injustice.',
    quote:
      '“For whoever wills among you to take a straight course. And you do not will except that Allāh wills—Lord of the worlds.”',
    quoteAttribution: 'Sūrah at-Takwīr (81:28–29)',
    context:
      'Verse 28 refutes the Jabriyyah by affirming real human will, while verse 29 refutes the Qadariyyah by placing human will beneath Allāh’s sovereign Will.',
    aliases: ['jabriyyah', 'jabriyya', 'jabarites', 'jabr'],
    relatedTerms: ['qadariyyah', 'maratib-qadar', 'jahmi'],
    source: 'Shifāʾ al-ʿAlīl, Ibn al-Qayyim (d. 751H), pp. 86–95; al-Milal wan-Niḥal, ash-Shahrastānī, 1/85',
  },
  {
    id: 'rafidah',
    term: 'Ar-Rāfiḍah',
    arabic: 'الرَّافِضَة',
    transliteration: 'ar-Rāfiḍah',
    linguisticRoot: 'ر-ف-ض — to reject, abandon',
    category: 'Sects & Groups',
    definition:
      'The extreme Shīʿī faction that earned its name when a group deserted Zayd ibn ʿAlī ibn al-Ḥusayn (d. 122H) after he refused to curse Abū Bakr and ʿUmar (may Allāh be pleased with them both). Their defining errors include declaring the vast majority of the Companions apostates, claiming infallible divine Imāmate, practicing dissimulation (taqiyyah), and rejecting the authentic Sunnah.',
    quote:
      '“You have rejected me (rafaḍtumūnī)!” — whence they were called ar-Rāfiḍah.',
    quoteAttribution: 'Imām Zayd ibn ʿAlī ibn al-Ḥusayn (d. 122H)',
    context:
      'Imām Mālik, Imām ash-Shāfiʿī, and Imām Aḥmad all noted that no sect among the people of desires was more brazen in fabricating lies than the Rāfiḍah.',
    aliases: ['rafidah', 'rafidi', 'rawafid', 'rāfiḍah'],
    relatedTerms: ['nasibah', 'mash-khuffayn', 'sunnah'],
    source: 'Minhāj as-Sunnah an-Nabawiyyah, Ibn Taymiyyah (d. 728H), 1/34; Maqālāt al-Islāmiyyīn, al-Ashʿarī, 1/137',
  },
  {
    id: 'nasibah',
    term: 'An-Nāṣibah',
    arabic: 'النَّاصِبَة (النَّوَاصِب)',
    transliteration: 'an-Nāṣibah (pl. an-Nawāṣib)',
    linguisticRoot: 'ن-ص-ب — to set up hostility against',
    category: 'Sects & Groups',
    definition:
      'Those who harbor hatred, enmity, or disparagement toward ʿAlī ibn Abī Ṭālib and the Prophetic Household (Ahl al-Bayt), representing the opposite extreme to the Rāfiḍah. Ahl as-Sunnah love and honor all of the Companions—Abū Bakr, ʿUmar, ʿUthmān, and ʿAlī—as well as the noble Household of the Prophet ﷺ without excess or neglect.',
    quote:
      '“By the One Who split the seed and created the soul, the unlettered Prophet ﷺ made a covenant with me: none loves me except a believer, and none hates me except a hypocrite.”',
    quoteAttribution: 'ʿAlī ibn Abī Ṭālib (d. 40H), Ṣaḥīḥ Muslim (no. 78)',
    context:
      'Ahl as-Sunnah are free from both the excess (ghuluww) of the Rāfiḍah and the animosity (naṣb) of the Nawāṣib.',
    aliases: ['nasibah', 'nawasib', 'nasibi', 'nāṣibah'],
    relatedTerms: ['rafidah', 'khawarij', 'salaf'],
    source: 'Ṣaḥīḥ Muslim, no. 78; al-ʿAqīdah al-Wāsiṭiyyah, Ibn Taymiyyah, p. 26',
  },
  {
    id: 'batiniyyah',
    term: 'Al-Bāṭiniyyah',
    arabic: 'البَاطِنِيَّة',
    transliteration: 'al-Bāṭiniyyah',
    linguisticRoot: 'ب-ط-ن — hidden, esoteric interior',
    category: 'Sects & Groups',
    definition:
      'Esoteric heretical sects (such as the Ismāʿīliyyah, Qarāmiṭah, and Nuṣayriyyah) who claim that every outward Qurʾānic verse and religious obligation (ẓāhir) possesses a secret hidden meaning (bāṭin) known only to their infallible “Imām”—using allegorical distortion to nullify prayer, fasting, ḥajj, and the resurrection.',
    quote:
      '“The outward reality of their school is Rafḍ (Shīʿism), while its inner reality is sheer disbelief (kufr maḥḍ).”',
    quoteAttribution: 'Abū Ḥāmid al-Ghazālī (d. 505H), in his refutation Faḍāʾiḥ al-Bāṭiniyyah',
    context:
      'In 317H, the Bāṭinī Qarāmiṭah stormed Makkah during Ḥajj, massacred pilgrims inside the Sacred Mosque, and stole the Black Stone for twenty-two years.',
    aliases: ['batiniyyah', 'qaramitah', 'ismailiyyah', 'bāṭiniyyah'],
    relatedTerms: ['tawil', 'tahrif', 'hulul-ittihad'],
    source: 'Faḍāʾiḥ al-Bāṭiniyyah, al-Ghazālī (d. 505H), p. 37; al-Bidāyah wan-Nihāyah, Ibn Kathīr, 11/160',
  },
  {
    id: 'mushabbihah-mujassimah',
    term: 'Al-Mushabbihah & al-Mujassimah',
    arabic: 'المُشَبِّهَة وَالمُجَسِّمَة',
    transliteration: 'al-Mushabbihah wal-Mujassimah',
    linguisticRoot: 'ش-ب-ه / ج-س-م — to liken / to ascribe a physical body',
    category: 'Sects & Groups',
    definition:
      'Deviant anthropomorphists (such as Hishām ibn al-Ḥakam, Dāwūd al-Jawāribī, and the Karrāmiyyah) who likened Allāh’s Attributes to created limbs and bodies. Note that scholastic sects routinely misapply “Mujassimah” as a slur against Ahl as-Sunnah merely for affirming Allāh’s Face, Hands, and Elevation above the Throne without likeness.',
    quote:
      '“The sign of the Jahmiyyah is their calling Ahl as-Sunnah ‘Mushabbihah’ (anthropomorphists).”',
    quoteAttribution: 'Imām Abū Ḥātim ar-Rāzī (d. 277H) & Imām Isḥāq ibn Rāhawayh (d. 238H)',
    context:
      'Ahl as-Sunnah stand firmly between the Muʿaṭṭilah and the Mushabbihah, affirming every Attribute as revealed while declaring Allāh utterly unlike His creation.',
    aliases: ['mushabbihah', 'mujassimah', 'anthropomorphists'],
    relatedTerms: ['tamthil', 'tanzih', 'karramiyyah', 'muattilah'],
    source: 'Sharḥ Uṣūl Iʿtiqād Ahl as-Sunnah, al-Lālakāʾī (d. 418H), no. 321; ʿAqīdat as-Salaf Aṣḥāb al-Ḥadīth, aṣ-Ṣābūnī (d. 449H), p. 101',
  },

  // =========================================================================
  // MANHAJ — METHODOLOGY OF THE SALAF
  // =========================================================================
  {
    id: 'salaf',
    term: 'As-Salaf aṣ-Ṣāliḥ',
    arabic: 'السَّلَف الصَّالِح',
    transliteration: 'as-Salaf aṣ-Ṣāliḥ',
    linguisticRoot: 'س-ل-ف — those who came before, predecessors',
    category: 'Manhaj',
    definition:
      'The righteous predecessors of the Muslim Ummah—primarily the first three commended generations: the Companions (Ṣaḥābah), the Successors (Tābiʿīn), and their followers (Atbāʿ at-Tābiʿīn)—whose collective understanding of the Qurʾān and Sunnah constitutes the authoritative standard for creed and methodology.',
    quote:
      '“The best of people are my generation, then those who follow them, then those who follow them.”',
    quoteAttribution: 'Ṣaḥīḥ al-Bukhārī (no. 2652) & Ṣaḥīḥ Muslim (no. 2533)',
    context:
      'Imām al-Awzāʿī (d. 157H) advised: “Hold firmly to the narrations of those who preceded you, even if the people reject you; and beware of the opinions of men, even if they beautify them with speech.”',
    aliases: ['salaf', 'salaf us-salih', 'as-salaf', 'salafi', 'salafiyyah'],
    relatedTerms: ['sunnah', 'firqah-najiyah', 'ittiba'],
    source: 'Ṣaḥīḥ al-Bukhārī, no. 2652; ash-Sharīʿah, al-Ājurrī (d. 360H), 1/445',
  },
  {
    id: 'sunnah',
    term: 'As-Sunnah',
    arabic: 'السُّنَّة',
    transliteration: 'as-Sunnah',
    linguisticRoot: 'س-ن-ن — trodden path, established way',
    category: 'Manhaj',
    definition:
      'The prophetic way in creed, worship, law, and character. In the usage of jurists it can mean a recommended act; in uṣūl it means the second source of revelation; and in the classical titles of the Salaf (Imām Aḥmad, al-Khallāl, al-Barbahārī, aṭ-Ṭabarī’s Ṣarīḥ as-Sunnah) “as-Sunnah” specifically denotes sound orthodox ʿAqīdah in contrast to innovation (bidʿah).',
    quote:
      '“Those of our scholars who passed away used to say: ‘Clinging to the Sunnah is salvation.’”',
    quoteAttribution: 'Imām Ibn Shihāb az-Zuhrī (d. 124H)',
    context:
      'Imām Mālik likened the Sunnah to the Ark of Nūḥ: whoever boards it is saved, and whoever stays behind drowns.',
    aliases: ['sunnah', 'sunna', 'as-sunnah'],
    relatedTerms: ['salaf', 'bidah', 'ittiba'],
    source: 'Sunan ad-Dārimī (d. 255H), no. 97; Sharḥ as-Sunnah, al-Barbahārī (d. 329H)',
  },
  {
    id: 'bidah',
    term: 'Bidʿah',
    arabic: 'البِدْعَة',
    transliteration: 'Bidʿah',
    linguisticRoot: 'ب-د-ع — to originate without prior precedent',
    category: 'Manhaj',
    definition:
      'A newly invented way in the religion that imitates Sharīʿah legislation and is intended to draw nearer to Allāh, yet lacks authentic evidence from the Qurʾān, Sunnah, or practice of the Companions. Every religious innovation is misguidance, whether in belief (bidʿah iʿtiqādiyyah) or worship (bidʿah ʿamaliyyah).',
    quote:
      '“Whoever introduces into this affair of ours that which is not from it, it is rejected.”',
    quoteAttribution: 'Ṣaḥīḥ al-Bukhārī (no. 2697) & Ṣaḥīḥ Muslim (no. 1718)',
    context:
      'ʿAbdullāh ibn ʿUmar (d. 73H) declared: “Every innovation is misguidance, even if the people see it as good.”',
    aliases: ['bidah', 'bid\'ah', 'bidʿah', 'bidat', 'innovation', 'innovations'],
    relatedTerms: ['sunnah', 'ittiba', 'tawqif', 'hawd'],
    source: 'Ṣaḥīḥ al-Bukhārī, no. 2697; al-Iʿtiṣām, ash-Shāṭibī (d. 790H), 1/50; al-Ibānah, Ibn Baṭṭah, no. 205',
  },
  {
    id: 'firqah-najiyah',
    term: 'Al-Firqah an-Nājiyah & aṭ-Ṭāʾifah al-Manṣūrah',
    arabic: 'الفِرْقَة النَّاجِيَة وَالطَّائِفَة المَنْصُورَة',
    transliteration: 'al-Firqah an-Nājiyah waṭ-Ṭāʾifah al-Manṣūrah',
    linguisticRoot: 'ن-ج-و / ن-ص-ر — saved / divinely aided',
    category: 'Manhaj',
    definition:
      'The “Saved Sect” (the single group saved from the Fire among the seventy-three sects) and the “Aided Group” remaining manifest upon the truth until the Hour. Early Imāms of the Sunnah unanimously identified them as Ahl al-Ḥadīth wal-Athar—those steadfast upon what the Prophet ﷺ and his Companions were upon.',
    quote:
      '“If they are not the People of Ḥadīth (Aṣḥāb al-Ḥadīth), then I do not know who they are!”',
    quoteAttribution: 'Imām Aḥmad ibn Ḥanbal (d. 241H)',
    context:
      'Imām al-Bukhārī recorded in his Ṣaḥīḥ that ʿAlī ibn al-Madīnī said of the Aided Group: “They are the People of Ḥadīth.”',
    aliases: ['firqah najiyah', 'taifah mansurah', 'saved sect', 'victorious group', 'ahl al-hadith'],
    relatedTerms: ['salaf', 'ghuraba', 'sunnah'],
    source: 'Ṣaḥīḥ al-Bukhārī, Kitāb al-Iʿtiṣām, no. 7311; Sharaf Aṣḥāb al-Ḥadīth, al-Khaṭīb al-Baghdādī, no. 41',
  },
  {
    id: 'ghuraba',
    term: 'Al-Ghurabāʾ',
    arabic: 'الغُرَبَاء',
    transliteration: 'al-Ghurabāʾ',
    linguisticRoot: 'غ-ر-ب — strangers, few in number amid a crowd',
    category: 'Manhaj',
    definition:
      '“The Strangers” praised by the Prophet ﷺ—those who revive and adhere steadfastly to the Sunnah when innovations, desires, and heedlessness spread widely among people, remaining patient in their minority status.',
    quote:
      '“Islām began as something strange, and it will return to being strange just as it began; so glad tidings (ṭūbā) to the strangers!”',
    quoteAttribution: 'Ṣaḥīḥ Muslim (no. 145)',
    context:
      'In another narration (Musnad Aḥmad, no. 6650), they are described as “a small number of righteous people among a vast multitude of evil people; those who disobey them are more than those who obey them.”',
    aliases: ['ghuraba', 'ghurabaa', 'ghurabāʾ', 'strangers'],
    relatedTerms: ['firqah-najiyah', 'sunnah', 'salaf'],
    source: 'Ṣaḥīḥ Muslim, no. 145; Kashf al-Kurbah fī Waṣf Ḥāl Ahl al-Ghurbah, Ibn Rajab (d. 795H)',
  },
  {
    id: 'ittiba',
    term: 'Al-Ittibāʿ',
    arabic: 'الِاتِّبَاع',
    transliteration: 'al-ʾIttibāʿ',
    linguisticRoot: 'ت-ب-ع — to follow closely in another’s footsteps',
    category: 'Manhaj',
    definition:
      'Following the Prophet ﷺ and the guidance of the Companions upon clear textual proof—standing cleanly between two blameworthy poles: blind partisan imitation (taqlīd madhmūm) and religious invention (ibtidāʿ).',
    quote:
      '“Follow (ittabiʿū) and do not innovate (lā tabtadiʿū), for you have been sufficed.”',
    quoteAttribution: 'ʿAbdullāh ibn Masʿūd (d. 32H)',
    context:
      'Imām Aḥmad explained: “Ittibāʿ is that a man follows what has come from the Prophet ﷺ and his Companions; after that, regarding the Tābiʿīn, he has a choice.”',
    aliases: ['ittiba', 'ittibaa', 'ittibāʿ'],
    relatedTerms: ['taqlid', 'bidah', 'sunnah'],
    source: 'Sunan ad-Dārimī (d. 255H), no. 211; Masāʾil al-Imām Aḥmad, Abū Dāwūd, p. 276',
  },
  {
    id: 'taqlid',
    term: 'At-Taqlīd al-Madhmūm',
    arabic: 'التَّقْلِيد المَذْمُوم',
    transliteration: 'at-Taqlīd al-Madhmūm',
    linguisticRoot: 'ق-ل-د — placing a collar/halter around the neck',
    category: 'Manhaj',
    definition:
      'Accepting the opinion of a scholar or school without evidence—specifically blameworthy when one clings to a scholar’s statement in direct opposition to a clear, authentic prophetic text after the proof has become manifest. While an unlearned layperson asks a trustworthy scholar (al-istiftāʾ), partisan blind following (taʿaṣṣub) was condemned by all four Imāms.',
    quote:
      '“Do not blindly imitate me, nor Mālik, nor ash-Shāfiʿī, nor al-Awzāʿī, nor ath-Thawrī; rather, take from where they took.”',
    quoteAttribution: 'Imām Aḥmad ibn Ḥanbal (d. 241H)',
    context:
      'Ibn ʿAbbās (may Allāh be pleased with them both) famously warned those who cited Abū Bakr and ʿUmar against a clear Sunnah: “Stones are about to rain down upon you from the sky! I say ‘The Messenger of Allāh ﷺ said’ and you say ‘Abū Bakr and ʿUmar said’!”',
    aliases: ['taqlid', 'taqleed', 'taqlīd', 'blind following'],
    relatedTerms: ['ittiba', 'sunnah', 'ijma'],
    source: 'Iʿlām al-Muwaqqiʿīn, Ibn al-Qayyim (d. 751H), 2/302; Jāmiʿ Bayān al-ʿIlm, Ibn ʿAbd al-Barr, 2/993',
  },
  {
    id: 'wala-bara',
    term: 'Al-Walāʾ wal-Barāʾ',
    arabic: 'الوَلَاء وَالبَرَاء',
    transliteration: 'al-Walāʾ wal-Barāʾ',
    linguisticRoot: 'و-ل-ي / ب-ر-أ — closeness and alliance / innocence and disavowal',
    category: 'Manhaj',
    definition:
      'Loving, aiding, and aligning with Allāh, His Messenger ﷺ, His religion, and the believers (al-walāʾ), while inwardly detesting disbelief, shirk, and falsehood and freeing oneself from them (al-barāʾ)—without transgressing justice or kindness toward peaceful non-Muslims [al-Mumtaḥanah: 8].',
    quote:
      '“The firmest handhold of faith is allegiance for the sake of Allāh, enmity for the sake of Allāh, love for the sake of Allāh, and hatred for the sake of Allāh.”',
    quoteAttribution: 'al-Muʿjam al-Kabīr, aṭ-Ṭabarānī (no. 11537), authenticated by al-Albānī (aṣ-Ṣaḥīḥah no. 1728)',
    context:
      'Ahl as-Sunnah hold that a sinful Muslim is loved to the degree of his faith and obedience, and disliked to the degree of his sin—avoiding the Khārijī binary that strips all loyalty from a sinner.',
    aliases: ['wala', 'bara', 'al-wala wal-bara', 'walāʾ', 'barāʾ'],
    relatedTerms: ['tawhid', 'hajr-shari', 'khawarij'],
    source: 'Sūrah al-Mumtaḥanah (60:4, 8); as-Silsilah aṣ-Ṣaḥīḥah, al-Albānī, no. 1728',
  },
  {
    id: 'hajr-shari',
    term: 'Al-Hajr ash-Sharʿī',
    arabic: 'الهَجْر الشَّرْعِيّ',
    transliteration: 'al-Hajr ash-Sharʿī',
    linguisticRoot: 'ه-ج-ر — to forsake, boycott, sever company',
    category: 'Manhaj',
    definition:
      'The legislated boycotting of open callers to major innovation or persistent public sin, practiced by the Salaf both to protect the faith of the community and to deter the offender toward repentance. As Ibn Taymiyyah emphasized, its application is governed by weighing religious benefit (maṣlaḥah) against harm (mafsadah) according to time, place, and strength of the Sunnah.',
    quote:
      '“Legislated boycotting varies according to the strength or weakness, multitude or scarcity of those practicing it; its purpose is to deter and discipline the boycotted person and to protect others from his harm.”',
    quoteAttribution: 'Shaykh al-Islām Ibn Taymiyyah (d. 728H)',
    context:
      'Grounded in the prophetic boycotting of Kaʿb ibn Mālik and his two companions for fifty days after Tabūk [al-Bukhārī no. 4418] until Allāh revealed their repentance.',
    aliases: ['hajr', 'al-hajr', 'boycotting'],
    relatedTerms: ['bidah', 'wala-bara', 'salaf'],
    source: 'Majmūʿ al-Fatāwā, Ibn Taymiyyah (d. 728H), 28/206; Ṣaḥīḥ al-Bukhārī, no. 4418',
  },

  // =========================================================================
  // UṢŪL AL-FIQH — LEGAL THEORY & TEXTUAL HERMENEUTICS
  // =========================================================================
  {
    id: 'ijma',
    term: 'Ijmāʿ',
    arabic: 'الإِجْمَاع',
    transliteration: 'ʾIjmāʿ',
    linguisticRoot: 'ج-م-ع — resolve, unanimous agreement',
    category: 'Uṣūl',
    definition:
      'The unanimous agreement of the qualified mujtahid scholars of the Muslim Ummah in any era following the death of the Prophet ﷺ upon a Sharʿī ruling or creedal matter. Valid consensus is an infallible, binding proof because the Ummah never unites upon misguidance.',
    quote:
      '“And whoever opposes the Messenger after guidance has become clear to him and follows other than the way of the believers—We will turn him to what he has chosen and burn him in Hell.”',
    quoteAttribution: 'Sūrah an-Nisāʾ (4:115)',
    context:
      'Ibn Taymiyyah observed that the surest, most indisputable ijmāʿ is the consensus of the Companions and Salaf prior to the spread of scholars across distant lands.',
    aliases: ['ijma', 'ijmaa', 'ʾijmāʿ', 'ijmāʿ', 'consensus'],
    relatedTerms: ['qiyas', 'salaf', 'ahad'],
    source: 'ar-Risālah, Imām ash-Shāfiʿī (d. 204H), p. 471; Majmūʿ al-Fatāwā, 19/192',
  },
  {
    id: 'qiyas',
    term: 'Qiyās',
    arabic: 'القِيَاس',
    transliteration: 'Qiyās',
    linguisticRoot: 'ق-ي-س — to measure, equate two things',
    category: 'Uṣūl',
    definition:
      'Analogical deduction in jurisprudence: extending an established textual ruling from an original case (aṣl) to a new case (farʿ) because both share the exact same effective legal cause (ʿillah). Valid qiyās never contradicts a revealed text, and the Salaf strictly forbade applying creaturely analogy to Allāh’s Attributes (using instead al-qiyās al-awlā—the analogy of highest perfection).',
    quote:
      '“And to Allāh belongs the highest attribute (al-mathal al-aʿlā).”',
    quoteAttribution: 'Sūrah an-Naḥl (16:60)',
    context:
      'Imām Ibn al-Qayyim demonstrated in Iʿlām al-Muwaqqiʿīn that sound qiyās always harmonizes with the Sunnah; whenever an analogy clashes with an authentic ḥadīth, the analogy is flawed (fāsid al-iʿtibār).',
    aliases: ['qiyas', 'qiyaas', 'qiyās', 'analogy'],
    relatedTerms: ['ijma', 'sadd-dharai', 'tawqif'],
    source: 'ar-Risālah, Imām ash-Shāfiʿī (d. 204H), p. 477; Iʿlām al-Muwaqqiʿīn, Ibn al-Qayyim, 1/195',
  },
  {
    id: 'nasikh-mansukh',
    term: 'An-Nāsikh wal-Mansūkh',
    arabic: 'النَّاسِخ وَالمَنْسُوخ',
    transliteration: 'an-Nāsikh wal-Mansūkh',
    linguisticRoot: 'ن-س-خ — to lift, supersede, transcribe',
    category: 'Uṣūl',
    definition:
      'Abrogation: the lifting of an earlier legislated ruling by a later revealed text from the Qurʾān or Sunnah during the lifetime of the Prophet ﷺ (such as changing the Qiblah from Jerusalem to Makkah or lifting the early prohibition on visiting graves). Abrogation applies strictly to legal commands, never to creed or factual reports.',
    quote:
      '“We do not abrogate a verse or cause it to be forgotten except that We bring forth one better than it or similar to it.”',
    quoteAttribution: 'Sūrah al-Baqarah (2:106)',
    context:
      'ʿAlī ibn Abī Ṭālib asked a preacher in the mosque of Kūfah: “Do you know the abrogating from the abrogated?” When he said no, ʿAlī replied: “You have perished and caused others to perish!”',
    aliases: ['nasikh', 'mansukh', 'naskh', 'abrogation', 'nāsikh', 'mansūkh'],
    relatedTerms: ['amm-khass', 'mutlaq-muqayyad', 'asbab-nuzul'],
    source: 'al-Iʿtibār fī an-Nāsikh wal-Mansūkh min al-Āthār, al-Ḥāzimī (d. 584H), p. 29; al-Uṣūl min ʿIlm al-Uṣūl, Ibn al-ʿUthaymīn',
  },
  {
    id: 'muhkam-mutashabih',
    term: 'Al-Muḥkam wal-Mutashābih',
    arabic: 'المُحْكَم وَالمُتَشَابِه',
    transliteration: 'al-Muḥkam wal-Mutashābih',
    linguisticRoot: 'ح-ك-م / ش-ب-ه — firmly established / resembling, ambiguous',
    category: 'Uṣūl',
    definition:
      'Muḥkam refers to clear, self-evident verses whose meaning is decisive and unmistakable; Mutashābih refers to verses that carry possible ambiguity to some readers and must therefore be interpreted in light of the muḥkam. People of deviation pursue ambiguous verses to sow doubt, whereas those firmly grounded in knowledge return every mutashābih back to the muḥkam.',
    quote:
      '“When you see those who follow what is ambiguous in it, those are the ones whom Allāh has named [as having deviation in their hearts], so beware of them.”',
    quoteAttribution: 'Ṣaḥīḥ al-Bukhārī (no. 4547) & Ṣaḥīḥ Muslim (no. 2665)',
    context:
      'The texts of Allāh’s Attributes are muḥkam in meaning and mutashābih only in their unseen modality (kayfiyyah).',
    aliases: ['muhkam', 'mutashabih', 'muḥkam', 'mutashābih'],
    relatedTerms: ['tawil', 'tafwid', 'amm-khass'],
    source: 'Sūrah Āl ʿImrān (3:7); Ṣaḥīḥ al-Bukhārī, no. 4547; al-Iklīl, Ibn Taymiyyah',
  },
  {
    id: 'amm-khass',
    term: 'Al-ʿĀmm wal-Khāṣṣ',
    arabic: 'العَامّ وَالخَاصّ',
    transliteration: 'al-ʿĀmm wal-Khāṣṣ (and Takhṣīṣ)',
    linguisticRoot: 'ع-م-م / خ-ص-ص — inclusive of all / singled out',
    category: 'Uṣūl',
    definition:
      'Al-ʿĀmm is an expression encompassing every individual to which it applies without numerical limit (e.g., “the believers,” “whoever”); al-Khāṣṣ is an expression restricted to specific individuals or subsets. Takhṣīṣ (specification) is narrowing a general text by another valid textual proof without abrogating the remainder of its scope.',
    quote:
      '“It is obligatory to act upon a general text in its generality until authentic evidence establishes specification (takhṣīṣ).”',
    quoteAttribution: 'Imām Muḥammad ibn Idrīs ash-Shāfiʿī (d. 204H)',
    context:
      'Many apparent contradictions between verses or ḥadīths dissolve immediately once one recognizes a general rule alongside its specific exception.',
    aliases: ['amm', 'khass', 'takhsis', 'ʿāmm', 'khāṣṣ'],
    relatedTerms: ['mutlaq-muqayyad', 'nasikh-mansukh', 'asbab-nuzul'],
    source: 'ar-Risālah, Imām ash-Shāfiʿī (d. 204H), pp. 53–64; Rawḍat an-Nāẓir, Ibn Qudāmah (d. 620H), 2/102',
  },
  {
    id: 'mutlaq-muqayyad',
    term: 'Al-Muṭlaq wal-Muqayyad',
    arabic: 'المُطْلَق وَالمُقَيَّد',
    transliteration: 'al-Muṭlaq wal-Muqayyad',
    linguisticRoot: 'ط-ل-ق / ق-ي-د — unrestricted / bound by a condition',
    category: 'Uṣūl',
    definition:
      'Al-Muṭlaq denotes an unqualified reality (such as “freeing a slave” in expiation for broken oaths), whereas al-Muqayyad adds a binding descriptor (such as “freeing a believing slave” in expiation for accidental manslaughter). When two texts share the same ruling and legal cause, the unrestricted text is carried upon the qualified one.',
    quote:
      '“Carrying the unrestricted upon the qualified when the ruling and cause unite is the method of harmonized fidelity to all revealed texts.”',
    quoteAttribution: 'al-Muwaffaq Ibn Qudāmah al-Maqdisī (d. 620H)',
    context:
      'Whereas al-ʿĀmm covers all members simultaneously (shumūl), al-Muṭlaq applies to any single valid instance on an alternate basis (badal).',
    aliases: ['mutlaq', 'muqayyad', 'muṭlaq', 'muqayyad'],
    relatedTerms: ['amm-khass', 'mafhum-mukhalafah'],
    source: 'Rawḍat an-Nāẓir, Ibn Qudāmah (d. 620H), 2/230; al-Uṣūl min ʿIlm al-Uṣūl, Ibn al-ʿUthaymīn',
  },
  {
    id: 'sadd-dharai',
    term: 'Sadd adh-Dharāʾiʿ',
    arabic: 'سَدّ الذَّرَائِع',
    transliteration: 'Sadd adh-Dharāʾiʿ',
    linguisticRoot: 'س-د-د / ذ-ر-ع — blocking avenues and conduits',
    category: 'Uṣūl',
    definition:
      'Blocking outwardly permissible means that predominantly or inevitably lead to unlawful harm (ḥarām) or shirk—such as forbidding building mosques over graves so they do not become shrines of worship, or forbidding reviling the idols of polytheists lest they revile Allāh in retaliation [al-Anʿām: 108].',
    quote:
      '“The principle of blocking the means to evil constitutes one quarter of the entire religion.”',
    quoteAttribution: 'Imām Ibn Qayyim al-Jawziyyah (d. 751H)',
    context:
      'In Iʿlām al-Muwaqqiʿīn, Ibn al-Qayyim enumerated ninety-nine explicit proofs from the Qurʾān and Sunnah establishing sadd adh-dharāʾiʿ.',
    aliases: ['sadd al-dharai', 'sadd adh-dharai', 'dharai', 'blocking the means'],
    relatedTerms: ['shirk', 'wara', 'qiyas'],
    source: 'Iʿlām al-Muwaqqiʿīn, Ibn al-Qayyim (d. 751H), 3/147–171; al-Muwāfaqāt, ash-Shāṭibī, 4/198',
  },
  {
    id: 'istishab',
    term: 'Al-Istiṣḥāb',
    arabic: 'الِاسْتِصْحَاب',
    transliteration: 'al-ʾIstiṣḥāb',
    linguisticRoot: 'ص-ح-ب — keeping an established state in accompaniment',
    category: 'Uṣūl',
    definition:
      'Presuming the continuity of a previously established legal or factual state until sound proof demonstrates a change. From it flow two supreme maxims: “Certainty is not removed by doubt” (al-yaqīn lā yazūlu bish-shakk) and “The default in worldly transactions and customs is permissibility” (al-aṣl fī al-ashyāʾ al-ibāḥah).',
    quote:
      '“He should not leave his prayer until he hears a sound or detects an odor.”',
    quoteAttribution: 'Ṣaḥīḥ al-Bukhārī (no. 137) & Ṣaḥīḥ Muslim (no. 361)',
    context:
      'In direct contrast to worldly customs, the default in acts of worship (ʿibādāt) is restriction to revealed texts (at-tawqīf) until evidence permits them.',
    aliases: ['istishab', 'istishaab', 'istiṣḥāb'],
    relatedTerms: ['tawqif', 'qiyas', 'ijma'],
    source: 'Ṣaḥīḥ al-Bukhārī, no. 137; al-Ashbāh wan-Naẓāʾir, as-Suyūṭī (d. 911H), p. 51',
  },
  {
    id: 'tawqif',
    term: 'At-Tawqīf',
    arabic: 'التَّوْقِيف',
    transliteration: 'at-Tawqīf (Tawqīfī)',
    linguisticRoot: 'و-ق-ف — halting strictly at the revealed boundary',
    category: 'Uṣūl',
    definition:
      'Strict restriction to what is explicitly established in the Qurʾān and authentic Sunnah, allowing no human invention or guesswork. Two domains of Islām are unconditionally tawqīfī: (1) Allāh’s Names, Attributes, and matters of the Unseen; and (2) all acts of religious worship (ʿibādāt).',
    quote:
      '“The default in acts of worship is prohibition and restriction (at-tawqīf), so nothing is legislated except what Allāh has legislated; and the default in worldly customs is permissibility, so nothing is forbidden except what Allāh has forbidden.”',
    quoteAttribution: 'Shaykh al-Islām Ibn Taymiyyah (d. 728H)',
    context:
      'Therefore, calling Allāh by an invented philosophical label like “al-ʿIllah al-Ūlā” (the First Cause) or inventing unprescribed forms of dhikr violates the principle of tawqīf.',
    aliases: ['tawqif', 'tawqeef', 'tawqifi', 'tawqīf'],
    relatedTerms: ['bidah', 'istishab', 'ithbat'],
    source: 'Majmūʿ al-Fatāwā, Ibn Taymiyyah (d. 728H), 29/16–18',
  },
  {
    id: 'mafhum-mukhalafah',
    term: 'Mafhūm al-Mukhālafah',
    arabic: 'مَفْهُوم المُخَالَفَة',
    transliteration: 'Mafhūm al-Mukhālafah',
    linguisticRoot: 'ف-ه-م / خ-ل-ف — divergent / contrary implication',
    category: 'Uṣūl',
    definition:
      'Deriving the opposite legal ruling for an unmentioned case when a revealed text attaches a ruling to a specific condition, attribute, number, or limit—for instance, the prophetic mention of zakāt on “freely grazing livestock” (as-sāʾimah) implies no zakāt is due on stall-fed livestock.',
    quote:
      '“For every forty freely grazing sheep, one sheep is due.”',
    quoteAttribution: 'Ṣaḥīḥ al-Bukhārī (no. 1454)',
    context:
      'Upheld by the majority of jurists (Mālikīs, Shāfiʿīs, and Ḥanbalīs) whenever no overriding text or contextual reason (such as answering a specific question or describing the usual case) neutralizes the contrary implication.',
    aliases: ['mafhum', 'mafhum al-mukhalafah', 'mafhūm'],
    relatedTerms: ['mutlaq-muqayyad', 'amm-khass', 'qiyas'],
    source: 'al-Baḥr al-Muḥīṭ, az-Zarkashī (d. 794H), 4/18; al-Uṣūl min ʿIlm al-Uṣūl, Ibn al-ʿUthaymīn',
  },

  // =========================================================================
  // FIQH & ʿIBĀDĀT — JURISPRUDENCE & WORSHIP
  // =========================================================================
  {
    id: 'iqa',
    term: 'Al-Iqʿāʾ',
    arabic: 'الإِقْعَاء فِي الصَّلَاة',
    transliteration: 'al-ʾIqʿāʾ',
    linguisticRoot: 'ق-ع-و — to sit back upon the heels',
    category: 'Fiqh',
    definition:
      'A term covering two completely distinct sitting postures in prayer: (1) The Sunnah Iqʿāʾ—placing the buttocks on the heels with both feet upright on the balls of the toes between the two prostrations, practiced by Ibn ʿAbbās and Ibn ʿUmar as a Sunnah; and (2) The Prohibited Iqʿāʾ—sitting with the buttocks directly on the ground while erecting the shins and placing the hands on the floor like a dog.',
    quote:
      '“We asked Ibn ʿAbbās about al-Iqʿāʾ upon the two feet, and he said: ‘It is the Sunnah.’ We said: ‘We see it as discomfort for a man.’ Ibn ʿAbbās replied: ‘Rather, it is the Sunnah of your Prophet ﷺ!’”',
    quoteAttribution: 'Ṣaḥīḥ Muslim (no. 536)',
    context:
      'Imām an-Nawawī and al-Bayhaqī reconciled the reports by explaining that the forbidden iqʿāʾ is the dog-like posture, while sitting upright on the heels between prostrations is an established prophetic Sunnah.',
    aliases: ['iqa', 'iqaa', 'al-iqa', 'iqʿāʾ', 'al-iqʿāʾ'],
    relatedTerms: ['sunnah', 'mash-khuffayn'],
    source: 'Ṣaḥīḥ Muslim, no. 536; al-Muṣannaf, ʿAbd ar-Razzāq (d. 211H), no. 3035; Sharḥ Ṣaḥīḥ Muslim, an-Nawawī, 5/21',
  },
  {
    id: 'mash-khuffayn',
    term: 'Al-Masḥ ʿalā al-Khuffayn',
    arabic: 'المَسْح عَلَى الخُفَّيْن',
    transliteration: 'al-Masḥ ʿalā al-Khuffayn',
    linguisticRoot: 'م-س-ح / خ-ف-ف — wiping over leather footwear',
    category: 'Fiqh',
    definition:
      'The prophetic concession of wiping with wet hands over leather socks (or thick covering socks) put on in a state of ritual purity during wuḍūʾ—one day and night for a resident, three days and nights for a traveler. Remarkably, the early Salaf included this fiqh ruling inside books of ʿAqīdah because the Rāfiḍah and Khawārij rejected this mutawātir Sunnah.',
    quote:
      '“There is no hesitation in my heart concerning wiping over the two khuffs; regarding it there are forty ḥadīths from the Companions of the Messenger of Allāh ﷺ.”',
    quoteAttribution: 'Imām Aḥmad ibn Ḥanbal (d. 241H)',
    context:
      'Jarīr ibn ʿAbdillāh’s report of the Prophet ﷺ wiping over his khuffs was treasured by the early jurists because Jarīr embraced Islām after Sūrah al-Māʾidah was revealed, proving it was never abrogated.',
    aliases: ['mash al-khuffayn', 'masḥ al-khuffayn', 'khuff', 'khuffayn', 'khuffs', 'wiping over socks', 'masḥ'],
    relatedTerms: ['mutawatir', 'rafidah', 'azimah-rukhsah'],
    source: 'Ṣaḥīḥ al-Bukhārī, no. 202; Ṣaḥīḥ Muslim, no. 272; Sharḥ al-ʿAqīdah aṭ-Ṭaḥāwiyyah, 2/555',
  },
  {
    id: 'azimah-rukhsah',
    term: 'Al-ʿAzīmah war-Rukhṣah',
    arabic: 'العَزِيمَة وَالرُّخْصَة',
    transliteration: 'al-ʿAzīmah war-Rukhṣah',
    linguisticRoot: 'ع-ز-م / ر-خ-ص — firm original resolve / easing concession',
    category: 'Fiqh',
    definition:
      'Al-ʿAzīmah is the original binding Sharīʿah ruling established for normal circumstances (e.g., praying four rakʿahs or fasting Ramaḍān); ar-Rukhṣah is a legislated concession relaxing that ruling due to a valid excuse such as travel, illness, or hardship (e.g., shortening prayer or wiping over khuffs).',
    quote:
      '“Indeed, Allāh loves that His concessions (rukhaṣ) be taken just as He hates that disobedience to Him be committed.”',
    quoteAttribution: 'Musnad Aḥmad (no. 5866), authenticated by Ibn Khuzaymah & al-Albānī (Irwāʾ al-Ghalīl no. 564)',
    context:
      'Accepting a legislated rukhṣah out of humility and compliance with revelation is superior to self-imposed austerity that turns away from Allāh’s ease.',
    aliases: ['azimah', 'rukhsah', 'rukhas', 'ʿazīmah', 'rukhṣah'],
    relatedTerms: ['mash-khuffayn', 'sunnah'],
    source: 'Musnad Aḥmad, no. 5866; al-Muwāfaqāt, ash-Shāṭibī (d. 790H), 1/466',
  },
  {
    id: 'fard-ayn-kifayah',
    term: 'Farḍ ʿAyn & Farḍ Kifāyah',
    arabic: 'فَرْض العَيْن وَفَرْض الكِفَايَة',
    transliteration: 'Farḍ ʿAyn & Farḍ Kifāyah',
    linguisticRoot: 'ف-ر-ض / ك-ف-ي — binding duty / sufficiency',
    category: 'Fiqh',
    definition:
      'Farḍ ʿAyn is an individual obligation binding upon every accountable Muslim personally (such as the five daily prayers, sound creed, and obligatory knowledge of one’s worship); Farḍ Kifāyah is a communal duty that, when fulfilled sufficiently by some Muslims, lifts the sin from the rest (such as funeral prayer, deep specialization in ḥadīth sciences, and judicial expertise).',
    quote:
      '“Seeking knowledge is an obligation (farīḍah) upon every Muslim.”',
    quoteAttribution: 'Sunan Ibn Mājah (no. 224), authenticated by al-Albānī',
    context:
      'Imām Aḥmad explained that the individually obligatory knowledge meant in this ḥadīth is whatever a servant needs to uphold his religion uprightly: Tawḥīd, prayer, fasting, zakāt (if wealthy), and lawful livelihood.',
    aliases: ['fard ayn', 'fard kifayah', 'farḍ ʿayn', 'farḍ kifāyah'],
    relatedTerms: ['tawhid', 'shurut-mawani'],
    source: 'Sunan Ibn Mājah, no. 224; Jāmiʿ Bayān al-ʿIlm, Ibn ʿAbd al-Barr (d. 463H), 1/53',
  },
  {
    id: 'shurut-mawani',
    term: 'Ash-Shurūṭ wal-Mawāniʿ',
    arabic: 'الشُّرُوط وَالمَوَانِع',
    transliteration: 'ash-Shurūṭ wal-Mawāniʿ',
    linguisticRoot: 'ش-ر-ط / م-ن-ع — prerequisites / preventive impediments',
    category: 'Fiqh',
    definition:
      'In both jurisprudence and creed (especially rulings on specific individuals), a Sharʿī judgement is not applied until its required conditions (shurūṭ) are fulfilled and all legitimate impediments (mawāniʿ—such as coercion, genuine ignorance, or mistaken interpretation before proof is established) are absent.',
    quote:
      '“Declaring a statement to be disbelief in general does not automatically necessitate declaring a specific individual a disbeliever until the conditions are met and the impediments are removed.”',
    quoteAttribution: 'Shaykh al-Islām Ibn Taymiyyah (d. 728H)',
    context:
      'This exact principle protects Ahl as-Sunnah from the recklessness of the Khawārij while keeping the boundaries of Tawḥīd and Sunnah crystal clear.',
    aliases: ['shurut', 'mawani', 'shurūṭ', 'mawāniʿ', 'impediments'],
    relatedTerms: ['khawarij', 'ijma', 'tawhid'],
    source: 'Majmūʿ al-Fatāwā, Ibn Taymiyyah (d. 728H), 12/487–498',
  },
  {
    id: 'ihdad',
    term: 'Al-Iḥdād',
    arabic: 'الإِحْدَاد',
    transliteration: 'al-ʾIḥdād',
    linguisticRoot: 'ح-د-د — restraint, holding back from adornment',
    category: 'Fiqh',
    definition:
      'The prescribed mourning restraint observed by a Muslim widow during her waiting period (ʿiddah) of four months and ten days (or until childbirth if pregnant), refraining from perfume, cosmetics, jewelry, dyed adornment, and staying overnight away from her marital home except for necessity.',
    quote:
      '“It is not lawful for a woman who believes in Allāh and the Last Day to mourn for any dead person beyond three days, except for a husband—four months and ten days.”',
    quoteAttribution: 'Ṣaḥīḥ al-Bukhārī (no. 5334) & Ṣaḥīḥ Muslim (no. 1486)',
    context:
      'In contrast to pre-Islamic practices of year-long isolation and superstition, Islām balanced dignified grief with mercy and clear boundaries.',
    aliases: ['ihdad', 'ihdaad', 'iḥdād', 'iddah'],
    relatedTerms: ['azimah-rukhsah', 'sunnah'],
    source: 'Ṣaḥīḥ al-Bukhārī, no. 5334; al-Mughnī, Ibn Qudāmah (d. 620H), 11/283',
  },

  // =========================================================================
  // TAFSĪR & QURʾĀNIC SCIENCES
  // =========================================================================
  {
    id: 'asbab-nuzul',
    term: 'Asbāb an-Nuzūl',
    arabic: 'أَسْبَاب النُّزُول',
    transliteration: 'ʾAsbāb an-Nuzūl',
    linguisticRoot: 'س-ب-ب / ن-ز-ل — occasions of descent/revelation',
    category: 'Tafsīr',
    definition:
      'The specific historical events or questions posed to the Prophet ﷺ upon which particular Qurʾānic verses were revealed. Knowing the authentic occasion illuminates a verse’s meaning, while the governing principle remains: “Consideration is given to the generality of the wording, not the specificity of the occasion” (al-ʿibrah bi-ʿumūm al-lafẓ lā bi-khuṣūṣ as-sabab).',
    quote:
      '“Knowledge of the occasion of revelation leads directly to understanding the verse, for knowledge of the cause yields knowledge of the effect.”',
    quoteAttribution: 'Shaykh al-Islām Ibn Taymiyyah (d. 728H)',
    context:
      'Only authentic chains going back to a Companion who witnessed the revelation are accepted for asbāb an-nuzūl, as compiled by al-Wāḥidī and refined by Ibn Ḥajar.',
    aliases: ['asbab al-nuzul', 'asbab an-nuzul', 'asbāb an-nuzūl', 'occasions of revelation'],
    relatedTerms: ['tafsir-mathur', 'amm-khass', 'nasikh-mansukh'],
    source: 'Muqaddimah fī Uṣūl at-Tafsīr, Ibn Taymiyyah (d. 728H), p. 48; al-Itqān, as-Suyūṭī, 1/108',
  },
  {
    id: 'ahruf-sabah',
    term: 'Al-Aḥruf as-Sabʿah',
    arabic: 'الأَحْرُف السَّبْعَة',
    transliteration: 'al-ʾAḥruf as-Sabʿah',
    linguisticRoot: 'ح-ر-ف — mode, aspect, dialectal facet',
    category: 'Tafsīr',
    definition:
      'The seven divinely revealed modes in which the Qurʾān was sent down to facilitate ease of recitation across the diverse Arab tribes in the early period. They are not the same as the later “Seven Qirāʾāt” (canonical readings), though the ʿUthmānī Muṣḥaf preserved all canonical readings whose skeletal script accommodates those revealed modes.',
    quote:
      '“Indeed, this Qurʾān has been revealed upon seven modes (aḥruf), so recite whichever of them is easiest.”',
    quoteAttribution: 'Ṣaḥīḥ al-Bukhārī (no. 4992) & Ṣaḥīḥ Muslim (no. 818)',
    context:
      'Ibn al-Jazarī explained that the variations among the seven aḥruf never produce contradiction; rather, each adds complementary nuance and richness of meaning.',
    aliases: ['ahruf', 'seven ahruf', 'al-ahruf', 'aḥruf'],
    relatedTerms: ['qiraat', 'mushaf', 'tafsir-mathur'],
    source: 'Ṣaḥīḥ al-Bukhārī, no. 4992; an-Nashr fī al-Qirāʾāt al-ʿAshr, Ibn al-Jazarī (d. 833H), 1/21–31',
  },
  {
    id: 'qiraat',
    term: 'Al-Qirāʾāt al-Mutawātirah & ash-Shādhdhah',
    arabic: 'القِرَاءَات المُتَوَاتِرَة وَالشَّاذَّة',
    transliteration: 'al-Qirāʾāt al-Mutawātirah wash-Shādhdhah',
    linguisticRoot: 'ق-ر-أ — canonical recitations',
    category: 'Tafsīr',
    definition:
      'A canonical Qurʾānic reading (Qirāʾah Ṣaḥīḥah / Mutawātirah—the Ten Readings) must satisfy three strict pillars: (1) an authentic, uninterrupted chain back to the Prophet ﷺ; (2) conformity with the consonantal script (rasm) of one of the ʿUthmānī Maṣāḥif; and (3) soundness in Arabic grammar. Any reading lacking one of these pillars is Shādhdhah (irregular): it may not be recited in prayer as Qurʾān, though authentic irregular Companion readings may aid tafsīr.',
    quote:
      '“Every reading that conforms to Arabic grammar even in one aspect, agrees with the ʿUthmānī script even probabilistically, and possesses an authentic chain—those are the three pillars.”',
    quoteAttribution: 'Imām Shams ad-Dīn ibn al-Jazarī (d. 833H)',
    context:
      'The ten mutawātir Imāms of Qirāʾah include Nāfiʿ, Ibn Kathīr al-Makkī, Abū ʿAmr, Ibn ʿĀmir, ʿĀṣim (via Ḥafṣ and Shuʿbah), Ḥamzah, al-Kisāʾī, Abū Jaʿfar, Yaʿqūb, and Khalaf.',
    aliases: ['qiraat', 'qira\'at', 'qirāʾāt', 'ten readings', 'qiraah shadhah'],
    relatedTerms: ['ahruf-sabah', 'mushaf', 'mutawatir'],
    source: 'Ṭayyibat an-Nashr, Ibn al-Jazarī (d. 833H), vv. 32–34; Mabāḥith fī ʿUlūm al-Qurʾān, al-Qaṭṭān',
  },
  {
    id: 'tafsir-mathur',
    term: 'At-Tafsīr bil-Maʾthūr',
    arabic: 'التَّفْسِير بِالمَأْثُور',
    transliteration: 'at-Tafsīr bil-Maʾthūr',
    linguisticRoot: 'ف-س-ر / أ-ث-ر — unveiling meaning via transmitted reports',
    category: 'Tafsīr',
    definition:
      'The highest, safest method of Qurʾānic exegesis, structured in four authoritative tiers: explaining the Qurʾān by the Qurʾān itself, then by the authentic Sunnah, then by the statements of the Companions who witnessed revelation, and then by the leading Tābiʿīn exegetes (such as Mujāhid, Saʿīd ibn Jubayr, ʿIkrimah, and Qatādah)—exemplified by the Tafsīrs of aṭ-Ṭabarī, Ibn Abī Ḥātim, and Ibn Kathīr.',
    quote:
      '“Whoever speaks concerning the Book of Allāh by his bare personal opinion—even if he happens to get it right—has erred.”',
    quoteAttribution: 'Sunan Abī Dāwūd (no. 3652), attributed to Jundub ibn ʿAbdillāh',
    context:
      'Tafsīr bil-Maʾthūr guards the Book of Allāh against arbitrary rationalist projection (at-tafsīr bir-raʾy al-madhmūm).',
    aliases: ['tafsir', 'tafsir bil mathur', 'tafsīr', 'maʾthūr'],
    relatedTerms: ['asbab-nuzul', 'israiliyyat', 'athar'],
    source: 'Muqaddimah Tafsīr Ibn Kathīr (d. 774H), 1/7–11; Muqaddimah fī Uṣūl at-Tafsīr, Ibn Taymiyyah',
  },
  {
    id: 'israiliyyat',
    term: 'Al-Isrāʾīliyyāt',
    arabic: 'الإِسْرَائِيلِيَّات',
    transliteration: 'al-ʾIsrāʾīliyyāt',
    linguisticRoot: 'Narrations originating from the People of the Book',
    category: 'Tafsīr',
    definition:
      'Reports originating from Jewish and Christian traditions concerning ancient prophets and history, sometimes cited in classical tafsīr works. Scholars classify them into three strict categories: (1) those confirmed by Islām (accepted); (2) those contradicting Islām (rejected); and (3) neutral historical details neither confirmed nor denied—which may be mentioned without affirming or denying their truth.',
    quote:
      '“Do not believe the People of the Book and do not disbelieve them, but say: ‘We believe in Allāh and what was revealed to us.’”',
    quoteAttribution: 'Ṣaḥīḥ al-Bukhārī (no. 4485)',
    context:
      'Ibn Kathīr warned readers extensively in his Tafsīr against relying on unverified Isrāʾīliyyāt concerning details Allāh deliberately left unspecified (such as the color of the dog of the Cave).',
    aliases: ['israiliyyat', 'isra\'iliyyat', 'isrāʾīliyyāt'],
    relatedTerms: ['tafsir-mathur', 'marfu-mawquf-maqtu'],
    source: 'Ṣaḥīḥ al-Bukhārī, no. 4485; Muqaddimah Tafsīr Ibn Kathīr, 1/10',
  },

  // =========================================================================
  // HEART-SOFTENERS (AR-RAQĀʾIQ) & GENERAL CLASSICAL TERMS
  // =========================================================================
  {
    id: 'taqwa',
    term: 'Taqwā',
    arabic: 'التَّقْوَى',
    transliteration: 'at-Taqwā',
    linguisticRoot: 'و-ق-ي — to shield, place a protective barrier',
    category: 'Heart-Softeners',
    definition:
      'Placing a protective shield between oneself and Allāh’s displeasure by fulfilling His commands upon sound knowledge while hoping for His reward, and abandoning His prohibitions upon sound knowledge while fearing His punishment.',
    quote:
      '“Taqwā is that you act in obedience to Allāh, upon a light from Allāh, hoping for the reward of Allāh; and that you abandon disobedience to Allāh, upon a light from Allāh, fearing the punishment of Allāh.”',
    quoteAttribution: 'Ṭalq ibn Ḥabīb al-ʿAnazī (d. ~100H)',
    context:
      'Imām adh-Dhahabī called Ṭalq’s definition the most comprehensive and precise description of Taqwā ever uttered.',
    aliases: ['taqwa', 'taqwaa', 'taqwā', 'piety', 'god-consciousness'],
    relatedTerms: ['ikhlas', 'wara', 'khashyah-khawf'],
    source: 'Kitāb az-Zuhd, Ibn al-Mubārak (d. 181H), no. 473; Siyar Aʿlām an-Nubalāʾ, adh-Dhahabī, 4/601',
  },
  {
    id: 'ikhlas',
    term: 'Ikhlāṣ',
    arabic: 'الإِخْلَاص',
    transliteration: 'al-ʾIkhlāṣ',
    linguisticRoot: 'خ-ل-ص — to purify, strip away every impurity',
    category: 'Heart-Softeners',
    definition:
      'Purifying every inward and outward act of worship exclusively for the Face of Allāh alone, untainted by ostentation (riyāʾ), seeking human applause, or worldly ambition. Alongside conformity to the Sunnah (mutābaʿah), it is one of the two indispensable pillars for any deed to be accepted.',
    quote:
      '“The most sincere (akhlaṣuh) and the most correct (aṣwabuh): for if a deed is sincere yet not correct [upon the Sunnah], it is not accepted; and if it is correct yet not sincere, it is not accepted—until it is both sincere for Allāh and correct upon the Sunnah.”',
    quoteAttribution: 'al-Fuḍayl ibn ʿIyāḍ (d. 187H), explaining Sūrah al-Mulk (67:2)',
    context:
      'Sufyān ath-Thawrī remarked: “I never treated anything more difficult upon myself than my own intention, for it constantly turns over within me.”',
    aliases: ['ikhlas', 'ikhlaas', 'ikhlāṣ', 'sincerity'],
    relatedTerms: ['ujb-riya', 'ittiba', 'taqwa'],
    source: 'Ḥilyat al-Awliyāʾ, Abū Nuʿaym (d. 430H), 8/95; Madārij as-Sālikīn, Ibn al-Qayyim, 2/91',
  },
  {
    id: 'zuhd',
    term: 'Zuhd',
    arabic: 'الزُّهْد',
    transliteration: 'az-Zuhd',
    linguisticRoot: 'ز-ه-د — to deem small, turn away from excess',
    category: 'Heart-Softeners',
    definition:
      'Detachment of the heart from whatever does not benefit one in the Hereafter. True Sunni zuhd is not wearing ragged garments or abandoning lawful earnings; rather, it is keeping the world in one’s hand rather than one’s heart, while remaining grateful in wealth and patient in scarcity.',
    quote:
      '“Zuhd in this world is three things: forsaking the unlawful—which is the zuhd of the general believers; forsaking excess in the lawful—which is the zuhd of the elite; and forsaking whatever distracts from Allāh—which is the zuhd of the knowers of Allāh.”',
    quoteAttribution: 'Imām Aḥmad ibn Ḥanbal (d. 241H)',
    context:
      'Imām Ibn al-Mubārak, Wakīʿ ibn al-Jarrāḥ, Imām Aḥmad, and Abū Ḥātim ar-Rāzī all authored monumental volumes titled “Kitāb az-Zuhd.”',
    aliases: ['zuhd', 'az-zuhd', 'asceticism', 'renunciation'],
    relatedTerms: ['wara', 'tul-amal', 'taqwa'],
    source: 'Madārij as-Sālikīn, Ibn al-Qayyim (d. 751H), 2/12; Kitāb az-Zuhd, Imām Aḥmad',
  },
  {
    id: 'wara',
    term: 'Waraʿ',
    arabic: 'الوَرَع',
    transliteration: 'al-Waraʿ',
    linguisticRoot: 'و-ر-ع — scrupulous restraint, holding back',
    category: 'Heart-Softeners',
    definition:
      'Scrupulous piety: abstaining not only from clear prohibitions but also from ambiguous or doubtful matters (shubahāt) out of fear of harming one’s religion or slipping into the unlawful, without crossing into obsessive whispers (waswasah).',
    quote:
      '“Leave that which makes you doubt for that which does not make you doubt.”',
    quoteAttribution: 'Jāmiʿ at-Tirmidhī (no. 2518) & Sunan an-Nasāʾī (no. 5711)',
    context:
      'Ibn Taymiyyah succinctly distinguished waraʿ from zuhd: “Waraʿ is leaving what you fear may harm you in the Hereafter, while zuhd is leaving what holds no benefit for you in the Hereafter.”',
    aliases: ['wara', 'warah', 'waraʿ', 'scrupulousness'],
    relatedTerms: ['zuhd', 'taqwa', 'sadd-dharai'],
    source: 'Jāmiʿ at-Tirmidhī, no. 2518; Kitāb al-Waraʿ, al-Marwadhī from Imām Aḥmad (d. 241H)',
  },
  {
    id: 'husn-zann',
    term: 'Ḥusn aẓ-Ẓann billāh',
    arabic: 'حُسْن الظَّنّ بِالله',
    transliteration: 'Ḥusn aẓ-Ẓann billāh',
    linguisticRoot: 'ح-س-ن / ظ-ن-ن — good expectation and trust in Allāh',
    category: 'Heart-Softeners',
    definition:
      'Harboring sincere, humble expectation of Allāh’s mercy, forgiveness, and fulfillment of His promises—always joined to obedience and repentance. Expecting mercy while persisting brazenly in sin is not ḥusn aẓ-ẓann, but self-delusion (ghirrah).',
    quote:
      '“None of you should die except while having good thoughts about Allāh.”',
    quoteAttribution: 'Ṣaḥīḥ Muslim (no. 2877)',
    context:
      'al-Ḥasan al-Baṣrī said: “The believer thinks well of his Lord, so he excels in his deeds; whereas the wicked man thinks ill of his Lord, so he corrupts his deeds.”',
    aliases: ['husn al-zann', 'husn az-zann', 'husn adh-dhann', 'ḥusn aẓ-ẓann'],
    relatedTerms: ['khashyah-khawf', 'inabah', 'taqwa'],
    source: 'Ṣaḥīḥ Muslim, no. 2877; Ḥusn aẓ-Ẓann billāh, Ibn Abī ad-Dunyā (d. 281H), no. 46',
  },
  {
    id: 'muraqabah',
    term: 'Al-Murāqabah',
    arabic: 'المُرَاقَبَة',
    transliteration: 'al-Murāqabah',
    linguisticRoot: 'ر-ق-ب — watchful vigilance, constant awareness',
    category: 'Heart-Softeners',
    definition:
      'The heart’s steady, unbroken consciousness that Allāh observes every secret thought, glance, intention, and solitary deed—forming the living fruit of Iḥsān (“that you worship Allāh as though you see Him, and if you do not see Him, He indeed sees you”).',
    quote:
      '“Indeed, Allāh is ever, over you, an Observer (Raqībā).”',
    quoteAttribution: 'Sūrah an-Nisāʾ (4:1)',
    context:
      'Ibn al-Qayyim described murāqabah as the very spirit of every station of servitude, guarding both private solitude (khalwah) and public conduct.',
    aliases: ['muraqabah', 'muraqaba', 'murāqabah', 'vigilance'],
    relatedTerms: ['muhasabah', 'ikhlas', 'maiyyah'],
    source: 'Ṣaḥīḥ Muslim, no. 8; Madārij as-Sālikīn, Ibn al-Qayyim (d. 751H), 2/65',
  },
  {
    id: 'muhasabah',
    term: 'Al-Muḥāsabah',
    arabic: 'المُحَاسَبَة',
    transliteration: 'al-Muḥāsabah',
    linguisticRoot: 'ح-س-ب — taking account, auditing',
    category: 'Heart-Softeners',
    definition:
      'Honest, regular self-reckoning in which a servant audits his intentions before acting, his sincerity during action, and his shortcomings afterward—seeking immediate repentance before the Great Reckoning of the Last Day.',
    quote:
      '“Hold yourselves to account before you are held to account, and weigh your deeds before they are weighed for you; for it will be lighter upon your reckoning tomorrow if you audit yourselves today.”',
    quoteAttribution: 'ʿUmar ibn al-Khaṭṭāb (d. 23H)',
    context:
      'Maymūn ibn Mihrān (d. 117H) said: “A servant is not truly God-fearing until he audits his own soul more strictly than a stingy partner audits his business partner.”',
    aliases: ['muhasabah', 'muhasaba', 'muḥāsabah', 'self-reckoning'],
    relatedTerms: ['muraqabah', 'mizan', 'tul-amal'],
    source: 'Kitāb az-Zuhd, Imām Aḥmad (d. 241H), p. 120; Muḥāsabat an-Nafs, Ibn Abī ad-Dunyā (d. 281H), no. 2',
  },
  {
    id: 'inabah',
    term: 'Al-Inābah',
    arabic: 'الإِنَابَة',
    transliteration: 'al-ʾInābah',
    linguisticRoot: 'ن-و-ب — to turn back repeatedly and earnestly',
    category: 'Heart-Softeners',
    definition:
      'A heightened form of repentance: hastening back to Allāh with the entire heart in love, humility, devotion, and eager obedience—not merely regretting a sin, but turning perpetually toward Allāh in both hardship and ease.',
    quote:
      '“Indeed, Ibrāhīm was forbearing, grieving in humility, and oft-returning (munīb).”',
    quoteAttribution: 'Sūrah Hūd (11:75)',
    context:
      'Ibn al-Qayyim noted that al-Inābah unites four realities: love for Allāh, humble submission to Him, turning wholly toward Him, and turning away from everything besides Him.',
    aliases: ['inabah', 'inaabah', 'inābah', 'munib'],
    relatedTerms: ['husn-zann', 'sakinah-tumaninah', 'taqwa'],
    source: 'Madārij as-Sālikīn, Ibn al-Qayyim (d. 751H), 1/433',
  },
  {
    id: 'khashyah-khawf',
    term: 'Al-Khashyah & al-Khawf',
    arabic: 'الخَشْيَة وَالخَوْف',
    transliteration: 'al-Khashyah wal-Khawf',
    linguisticRoot: 'خ-ش-ي / خ-و-ف — reverent awe born of knowledge / fear',
    category: 'Heart-Softeners',
    definition:
      'While al-Khawf is general fear of harm or punishment, al-Khashyah is a loftier, more specific reverent awe rooted directly in true knowledge (maʿrifah) of Allāh’s greatness, majesty, and perfect Attributes. The deeper one’s knowledge of Allāh, the greater one’s khashyah.',
    quote:
      '“Only those fear Allāh [with khashyah], from among His servants, who have knowledge.”',
    quoteAttribution: 'Sūrah Fāṭir (35:28)',
    context:
      'Ibn Masʿūd (may Allāh be pleased with him) remarked: “Sufficient is khashyah of Allāh as knowledge, and sufficient is self-delusion concerning Allāh as ignorance.”',
    aliases: ['khashyah', 'khawf', 'khashya', 'al-khashyah', 'al-khawf'],
    relatedTerms: ['taqwa', 'husn-zann', 'muraqabah'],
    source: 'Sūrah Fāṭir (35:28); Madārij as-Sālikīn, Ibn al-Qayyim, 1/510; Ḥilyat al-Awliyāʾ, 1/131',
  },
  {
    id: 'tul-amal',
    term: 'Ṭūl al-Amal',
    arabic: 'طُول الأَمَل',
    transliteration: 'Ṭūl al-ʾAmal',
    linguisticRoot: 'ط-و-ل / أ-م-ل — extended, heedless worldly expectation',
    category: 'Heart-Softeners',
    definition:
      'Heedlessly projecting a long, uninterrupted worldly future while forgetting the nearness of death. Classical scholars identify ṭūl al-amal as a root disease of the heart that breeds procrastination in repentance, laziness in obedience, and fierce attachment to the world.',
    quote:
      '“The sixth obstacle: you close the door of distant hope (al-amal) and open the door of preparation for death.”',
    quoteAttribution: 'Ibrāhīm ibn ʾAdham (d. 162H)',
    context:
      'ʿAlī ibn Abī Ṭālib warned: “What I fear most for you are two things: following desires and extended worldly hope (ṭūl al-amal); following desires turns one away from truth, while extended hope makes one forget the Hereafter.”',
    aliases: ['tul al-amal', 'tūl al-amal', 'amal', 'distant hope'],
    relatedTerms: ['zuhd', 'muhasabah', 'barzakh'],
    source: 'Siyar as-Salaf aṣ-Ṣāliḥīn, al-Aṣbahānī (d. 535H), 3/971; Ṣaḥīḥ al-Bukhārī, Kitāb ar-Riqāq (Chapter on Hope)',
  },
  {
    id: 'ujb-riya',
    term: 'Al-ʿUjb & ar-Riyāʾ',
    arabic: 'العُجْب وَالرِّيَاء',
    transliteration: 'al-ʿUjb war-Riyāʾ',
    linguisticRoot: 'ع-ج-ب / ر-أ-ي — self-admiration / showing off to be seen',
    category: 'Heart-Softeners',
    definition:
      'Two subtle spiritual destroyers of deeds: ar-Riyāʾ (Minor Shirk) is performing or embellishing worship to win human eyes and praise; al-ʿUjb is inward self-admiration—forgetting Allāh’s favor and attributing one’s worship, knowledge, or success to oneself. As Ibn Taymiyyah observed, riyāʾ is associating people with Allāh, whereas ʿujb is associating one’s own ego with Allāh.',
    quote:
      '“What I fear most for you is Minor Shirk.” They asked: “What is Minor Shirk, O Messenger of Allāh?” He replied: “Ostentation (ar-riyāʾ).”',
    quoteAttribution: 'Musnad Aḥmad (no. 23630), authenticated by al-Albānī (aṣ-Ṣaḥīḥah no. 951)',
    context:
      'Muṭarrif ibn ʿAbdillāh (d. 95H) said: “That I sleep through the night and wake up remorseful is more beloved to me than standing in night prayer and waking up self-admiring (muʿjib).”',
    aliases: ['ujb', 'riya', 'riyaa', 'ʿujb', 'riyāʾ', 'ostentation'],
    relatedTerms: ['ikhlas', 'shirk', 'muhasabah'],
    source: 'Musnad Aḥmad, no. 23630; Majmūʿ al-Fatāwā, Ibn Taymiyyah, 10/277; Kitāb az-Zuhd, Imām Aḥmad, p. 240',
  },
  {
    id: 'sakinah-tumaninah',
    term: 'As-Sakīnah & aṭ-Ṭumaʾnīnah',
    arabic: 'السَّكِينَة وَالطُّمَأْنِينَة',
    transliteration: 'as-Sakīnah waṭ-Ṭumaʾnīnah',
    linguisticRoot: 'س-ك-ن / ط-م-أ-ن — stillness, serene composure of the heart',
    category: 'Heart-Softeners',
    definition:
      'Divinely sent tranquility and composure that descends into the believer’s heart during recitation of the Qurʾān, remembrance of Allāh, and moments of acute trial—quieting panic, anchoring certainty, and steadying the limbs upon obedience.',
    quote:
      '“It is He Who sent down tranquility (as-sakīnah) into the hearts of the believers that they would increase in faith along with their faith.”',
    quoteAttribution: 'Sūrah al-Fatḥ (48:4)',
    context:
      'Ibn al-Qayyim recounted that whenever intense hardship struck Shaykh al-Islām Ibn Taymiyyah, he would recite the verses of sakīnah and experience remarkable stillness and strength of heart.',
    aliases: ['sakinah', 'tumaninah', 'sakīnah', 'ṭumaʾnīnah', 'tranquility'],
    relatedTerms: ['inabah', 'husn-zann', 'khashyah-khawf'],
    source: 'Sūrah al-Fatḥ (48:4); Madārij as-Sālikīn, Ibn al-Qayyim (d. 751H), 2/471',
  },
  {
    id: 'futuwwah',
    term: 'Al-Futuwwah',
    arabic: 'الفُتُوَّة',
    transliteration: 'al-Futuwwah',
    linguisticRoot: 'ف-ت-و — noble youthfulness, moral chivalry',
    category: 'Heart-Softeners',
    definition:
      'Classical Islamic chivalry and nobility of character: giving freely without reminding others of favors, overlooking the faults of one’s brothers, restraining harm, and standing upright for truth without seeking personal vindication.',
    quote:
      '“Futuwwah is that you do not see yourself as superior to others, that you give generously without claiming credit, and that you overlook the stumbles of your companions.”',
    quoteAttribution: 'al-Fuḍayl ibn ʿIyāḍ (d. 187H)',
    context:
      'In the Qurʾān, Allāh honored Ibrāhīm (21:60) and the Youths of the Cave (18:13) with the title “fatā / fityah” for their courage in upholding Tawḥīd.',
    aliases: ['futuwwah', 'futuwa', 'chivalry'],
    relatedTerms: ['zuhd', 'ikhlas', 'taqwa'],
    source: 'Madārij as-Sālikīn, Ibn al-Qayyim (d. 751H), 2/341; ar-Risālah al-Qushayriyyah, p. 358',
  },
  {
    id: 'abir',
    term: 'ʿAbīr',
    arabic: 'العَبِير',
    transliteration: 'al-ʿAbīr',
    linguisticRoot: 'ع-ب-ر — rich fragrance blended with saffron',
    category: 'General',
    definition:
      'A prized classical Arabian compound perfume prepared primarily with saffron and aromatic resins. Frequently encountered in classical Arabic poetry and ascetic literature as a contrast between luxurious ease and rugged devotion in the path of Allāh.',
    quote:
      '“The scent of ʿabīr is for you, while our ʿabīr is the dust of the horses’ hoof-tips—and the most pleasant of dust.”',
    quoteAttribution: 'Imām ʿAbdullāh ibn al-Mubārak (d. 181H), in his epistle-poem to al-Fuḍayl ibn ʿIyāḍ',
    context:
      'Appears directly in Ibn al-Mubārak’s famous poem “Yā ʿĀbida al-Ḥaramayn” preserved in this archive.',
    aliases: ['abir', 'abeer', 'ʿabīr', 'al-ʿabīr'],
    relatedTerms: ['zuhd', 'salaf'],
    source: 'Lisān al-ʿArab, Ibn Manẓūr (d. 711H), 4/532; Siyar Aʿlām an-Nubalāʾ, adh-Dhahabī, 8/412',
  },
  {
    id: 'mushaf',
    term: 'Muṣḥaf',
    arabic: 'المُصْحَف',
    transliteration: 'Muṣḥaf (pl. Maṣāḥif)',
    linguisticRoot: 'ص-ح-ف — bound gathering of written leaves (ṣuḥuf)',
    category: 'General',
    definition:
      'The physical bound codex or manuscript containing the written text of the Qurʾān, first compiled into a single master copy under Abū Bakr aṣ-Ṣiddīq and standardized across the provinces under ʿUthmān ibn ʿAffān (may Allāh be pleased with them both).',
    quote:
      '“The Qurʾān is the Speech of Allāh—uncreated—whether recited upon tongues, memorized in chests, or written in the maṣāḥif.”',
    quoteAttribution: 'Imām Abū Jaʿfar aṭ-Ṭaḥāwī (d. 321H) & Imām Ibn Baṭṭah (d. 387H)',
    context:
      'The Salaf maintained deep reverence for the Muṣḥaf, distinguishing between the created paper and ink and the uncreated Speech of Allāh inscribed therein.',
    aliases: ['mushaf', 'mus\'haf', 'muṣḥaf', 'masahif', 'maṣāḥif'],
    relatedTerms: ['lafziyyah', 'ahruf-sabah', 'qiraat'],
    source: 'Kitāb al-Maṣāḥif, Ibn Abī Dāwūd (d. 316H); al-Ibānah al-Kubrā, Ibn Baṭṭah, 5/188',
  },
];
