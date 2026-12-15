import { GlossaryTerm } from '../types/glossary';

/**
 * Part 1: ʿAqīdah (Creed & Theology) and Ḥadīth Sciences (Muṣṭalaḥ & ʿIlal)
 */
export const GLOSSARY_PART_1: GlossaryTerm[] = [
  // =========================================================================
  // ʿAQĪDAH — CREED, DIVINE ATTRIBUTES & ESCHATOLOGY
  // =========================================================================
  {
    id: 'tawhid',
    term: 'Tawḥīd',
    arabic: 'التَّوْحِيد',
    transliteration: 'Tawḥīd',
    linguisticRoot: 'و-ح-د — to single out, render unique',
    category: 'ʿAqīdah',
    definition:
      'Singling out Allāh alone in His Lordship (Rubūbiyyah), His exclusive right to all inward and outward worship (Ulūhiyyah), and His most beautiful Names and lofty Attributes (al-Asmāʾ waṣ-Ṣifāt). It is the foundational message of every Messenger and the sole criterion separating salvation from eternal ruin.',
    quote:
      '“And I did not create the jinn and mankind except that they should worship Me.”',
    quoteAttribution: 'Sūrah adh-Dhāriyāt (51:56)',
    context:
      'Ibn ʿAbbās (may Allāh be pleased with them both) explained that every occurrence of worship (ʿibādah) in the Qurʾān signifies Tawḥīd.',
    aliases: ['tawhid', 'tawheed', 'tawhīd', 'monotheism'],
    relatedTerms: ['shirk', 'ithbat', 'tanzih'],
    source: 'Kitāb at-Tawḥīd, Muḥammad ibn ʿAbd al-Wahhāb (d. 1206H); Tafsīr al-Baghawī (under Sūrah al-Baqarah 2:21 & adh-Dhāriyāt 51:56)',
  },
  {
    id: 'shirk',
    term: 'Shirk',
    arabic: 'الشِّرْك',
    transliteration: 'ash-Shirk',
    linguisticRoot: 'ش-ر-ك — to share, take a partner',
    category: 'ʿAqīdah',
    definition:
      'Directing any act of worship, divine prerogative, or unique attribute of Lordship to other than Allāh. It divides into Major Shirk (Shirk Akbar), which nullifies Islām and is never forgiven if one dies upon it, and Minor Shirk (Shirk Aṣghar), such as subtle ostentation (riyāʾ) or swearing by other than Allāh, which severely diminishes Tawḥīd without expelling from the fold.',
    quote:
      '“Indeed, Allāh does not forgive that partners be associated with Him, but He forgives what is less than that for whom He wills.”',
    quoteAttribution: 'Sūrah an-Nisāʾ (4:48)',
    context:
      'Ibn Masʿūd (may Allāh be pleased with him) said: “That I swear by Allāh falsely is more beloved to me than swearing by other than Him truthfully.”',
    aliases: ['shirk', 'ash-shirk', 'polytheism'],
    relatedTerms: ['tawhid', 'ujb-riya'],
    source: 'al-Muʿjam al-Kabīr, aṭ-Ṭabarānī (vol. 9, p. 183, no. 8870); Fatḥ al-Majīd, ʿAbd ar-Raḥmān ibn Ḥasan (d. 1285H)',
  },
  {
    id: 'ithbat',
    term: 'Ithbāt',
    arabic: 'الإِثْبَات',
    transliteration: 'ʾIthbāt',
    linguisticRoot: 'ث-ب-ت — to establish firmly, affirm',
    category: 'ʿAqīdah',
    definition:
      'Affirming for Allāh every Name and Attribute that He affirmed for Himself in His Book or upon the tongue of His Messenger ﷺ, upon its real meaning befitting His Majesty, strictly free from four deviations: distortion (taḥrīf), negation (taʿṭīl), inquiring into modality (takyīf), and likening to creation (tamthīl).',
    quote:
      '“From faith in Allāh is faith in that by which He has described Himself in His Book and by which His Messenger Muḥammad ﷺ described Him, without taḥrīf or taʿṭīl, and without takyīf or tamthīl.”',
    quoteAttribution: 'Shaykh al-Islām Ibn Taymiyyah (d. 728H)',
    context:
      'The way of Ahl as-Sunnah unites detailed affirmation (ithbāt mufaṣṣal) with comprehensive negation of imperfection (nafy mujmal), opposite to the rationalists who reverse the two.',
    aliases: ['ithbat', 'ithbaat', 'ʾithbāt'],
    relatedTerms: ['tanzih', 'tatil', 'tahrif', 'takyif', 'tamthil'],
    source: 'al-ʿAqīdah al-Wāsiṭiyyah, Ibn Taymiyyah (in Majmūʿ al-Fatāwā, vol. 3, p. 129)',
  },
  {
    id: 'tanzih',
    term: 'Tanzīh',
    arabic: 'التَّنْزِيه',
    transliteration: 'Tanzīh',
    linguisticRoot: 'ن-ز-ه — to keep far removed from blemish',
    category: 'ʿAqīdah',
    definition:
      'Declaring Allāh utterly transcendent and free from every defect, deficiency, need, and likeness to created beings. True Sharʿī tanzīh affirms Allāh’s perfection alongside His Attributes, whereas philosophical “tanzīh” falsely equates affirming Attributes with anthropomorphism and thereby collapses into negation (taʿṭīl).',
    quote:
      '“There is nothing like unto Him, and He is the All-Hearer, the All-Seer.”',
    quoteAttribution: 'Sūrah ash-Shūrā (42:11)',
    context:
      'The first half of this verse refutes the anthropomorphists (Mumaththilah), while the second half refutes the negators (Muʿaṭṭilah).',
    aliases: ['tanzih', 'tanzeeh', 'tanzīh'],
    relatedTerms: ['ithbat', 'tamthil', 'tatil'],
    source: 'Sūrah ash-Shūrā (42:11); Sharḥ al-ʿAqīdah aṭ-Ṭaḥāwiyyah, Ibn Abī al-ʿIzz (d. 792H)',
  },
  {
    id: 'tawil',
    term: 'Taʾwīl',
    arabic: 'التَّأْوِيل',
    transliteration: 'Taʾwīl',
    linguisticRoot: 'أ-و-ل — to return to an origin or final outcome',
    category: 'ʿAqīdah',
    definition:
      'A term with three distinct usages: (1) in the Qurʾān and Sunnah, the ultimate reality or actual unfolding of a statement or command; (2) in early exegesis (such as Ibn Jarīr aṭ-Ṭabarī), the explanation and tafsīr of a verse; and (3) in later scholastic theology (ʿilm al-kalām), diverting a word from its apparent, predominant meaning to a remote figurative meaning—which is blameworthy distortion when applied to Allāh’s Attributes without decisive proof.',
    quote:
      '“Pass them on as they have come, without asking how.”',
    quoteAttribution: 'Al-Awzāʿī, Sufyān ath-Thawrī, Mālik ibn Anas, and al-Layth ibn Saʿd (via al-Walīd ibn Muslim)',
    context:
      'When applied to the Attributes of Allāh without textual warrant, scholastic taʾwīl is in reality taḥrīf (distortion) dressed in polite terminology.',
    aliases: ['tawil', 'taweel', 'ta\'wil', 'ta\'weel', 'taʾwīl'],
    relatedTerms: ['tahrif', 'tatil', 'tafwid', 'muhkam-mutashabih'],
    source: 'Sharḥ Uṣūl Iʿtiqād Ahl as-Sunnah, al-Lālakāʾī (ed. al-Ghāmidī, vol. 3, p. 527, no. 875); al-Asmāʾ waṣ-Ṣifāt, al-Bayhaqī (vol. 2, p. 377, no. 955); al-Iklīl fī al-Mutashābih wat-Taʾwīl, Ibn Taymiyyah (d. 728H)',
  },
  {
    id: 'tahrif',
    term: 'Taḥrīf',
    arabic: 'التَّحْرِيف',
    transliteration: 'Taḥrīf',
    linguisticRoot: 'ح-ر-ف — to incline, turn aside, alter',
    category: 'ʿAqīdah',
    definition:
      'Altering revealed texts either in wording (taḥrīf al-lafẓ, such as changing vowel endings or letters) or in meaning (taḥrīf al-maʿnā, such as redefining Allāh’s Hand as “power” or His Istiwāʾ over the Throne as “conquering” [istīlāʾ]).',
    quote:
      '“They distort words from their proper places and have forgotten a portion of that of which they were reminded.”',
    quoteAttribution: 'Sūrah al-Māʾidah (5:13)',
    context:
      'Scholars of the Sunnah use the Qurʾānic term taḥrīf rather than taʾwīl for speculative reinterpretation of the Attributes because it accurately names the corruption of meaning.',
    aliases: ['tahrif', 'tahreef', 'taḥrīf'],
    relatedTerms: ['tawil', 'tatil', 'istawa'],
    source: 'al-Qawāʿid al-Muthlā, Ibn al-ʿUthaymīn (d. 1421H); aṣ-Ṣawāʿiq al-Mursalah, Ibn al-Qayyim (d. 751H)',
  },
  {
    id: 'tatil',
    term: 'Taʿṭīl',
    arabic: 'التَّعْطِيل',
    transliteration: 'Taʿṭīl',
    linguisticRoot: 'ع-ط-ل — to empty, strip bare, leave devoid',
    category: 'ʿAqīdah',
    definition:
      'Divesting Allāh of His Names or Attributes, either totally (as done by the Jahmiyyah and Bāṭiniyyah) or partially (as done by the Muʿtazilah and scholastic Ashʿarīs/Māturīdīs who negate Allāh’s Attributes of Action or lofty Attributes such as Hands, Face, and Istiwāʾ).',
    quote:
      '“The negator (muʿaṭṭil) worships a non-existent void, whereas the anthropomorphist (mumaththil) worships an idol; and the monotheist worships One single God, the Eternal Refuge.”',
    quoteAttribution: 'Imām Ibn al-Qayyim (d. 751H)',
    context:
      'In classical Arabic, a well left unused is called biʾr muʿaṭṭalah—likewise, the Muʿaṭṭilah leave the revealed texts emptied of their real divine meanings.',
    aliases: ['tatil', 'tateel', 'ta\'til', 'ta\'teel', 'taʿṭīl'],
    relatedTerms: ['muattilah', 'tahrif', 'ithbat', 'jahmi'],
    source: 'aṣ-Ṣawāʿiq al-Mursalah, Ibn al-Qayyim (vol. 1, p. 148); Kitāb at-Tawḥīd, Ibn Khuzaymah (d. 311H)',
  },
  {
    id: 'takyif',
    term: 'Takyīf',
    arabic: 'التَّكْيِيف',
    transliteration: 'Takyīf',
    linguisticRoot: 'ك-ي-ف — to assign a “how” or physical modality',
    category: 'ʿAqīdah',
    definition:
      'Attempting to specify, imagine, or articulate the exact modality (kayfiyyah) of an Attribute of Allāh—even without explicitly comparing it to a specific creature. Ahl as-Sunnah affirm that Allāh’s Attributes have a real kayfiyyah known to Allāh alone, while strictly denying human knowledge of it.',
    quote:
      '“Al-Istiwāʾ is not unknown, the modality (al-kayf) is beyond human comprehension, believing in it is obligatory, and asking about it is an innovation.”',
    quoteAttribution: 'Imām Mālik ibn Anas (d. 179H)',
    context:
      'Speaking about the Attributes follows the same rule as speaking about Allāh’s Essence: just as He has a real Essence whose modality we do not know, He has real Attributes whose modality we do not know.',
    aliases: ['takyif', 'takyeef', 'takyīf'],
    relatedTerms: ['tamthil', 'tafwid', 'istawa'],
    source: 'al-Asmāʾ waṣ-Ṣifāt, al-Bayhaqī (vol. 2, p. 305–306); Sharḥ Uṣūl Iʿtiqād Ahl as-Sunnah, al-Lālakāʾī (ed. al-Ghāmidī, vol. 3, p. 441, no. 664); al-Fatwā al-Ḥamawiyyah al-Kubrā, Ibn Taymiyyah (d. 728H)',
  },
  {
    id: 'tamthil',
    term: 'Tamthīl',
    arabic: 'التَّمْثِيل',
    transliteration: 'Tamthīl (and Tashbīh)',
    linguisticRoot: 'م-ث-ل — to equate, posit an exact likeness',
    category: 'ʿAqīdah',
    definition:
      'Claiming that any Attribute of Allāh is identical in reality or modality to the attributes of created beings (e.g., claiming Allāh’s Hearing or Hand is like a human’s). Tamthīl denotes full equivalence, whereas tashbīh denotes similarity in some respect; both are rejected regarding Allāh’s unique Attributes.',
    quote:
      '“Whoever likens Allāh to His creation has disbelieved, and whoever denies what Allāh has described Himself with has disbelieved; there is no likeness (tashbīh) in what Allāh described Himself with or what His Messenger described Him with.”',
    quoteAttribution: 'Imām Nuʿaym ibn Ḥammād al-Khuzāʿī (d. 228H)',
    context:
      'Sharing a general linguistic name (such as “hearing” or “life”) between Creator and creation does not imply likeness in reality; the Attribute of each corresponds strictly to the nature of the one to whom it is attributed.',
    aliases: ['tamthil', 'tamtheel', 'tamthīl', 'tashbih', 'tashbeeh'],
    relatedTerms: ['tanzih', 'takyif', 'mushabbihah-mujassimah'],
    source: 'Sharḥ Uṣūl Iʿtiqād Ahl as-Sunnah, al-Lālakāʾī (ed. al-Ghāmidī, vol. 3, p. 587, no. 936); al-ʿUluww & Siyar Aʿlām an-Nubalāʾ, adh-Dhahabī (d. 748H)',
  },
  {
    id: 'tafwid',
    term: 'Tafwīḍ',
    arabic: 'التَّفْوِيض',
    transliteration: 'Tafwīḍ (al-Kayfiyyah vs al-Maʿnā)',
    linguisticRoot: 'ف-و-ض — to consign, entrust, relegate',
    category: 'ʿAqīdah',
    definition:
      'Relegating knowledge to Allāh. Scholars distinguish sharply between two forms: (1) Tafwīḍ al-Kayfiyyah (relegating the modality of Allāh’s Attributes while affirming their clear Arabic meanings)—which is the unanimous creed of the Salaf; and (2) Tafwīḍ al-Maʿnā (claiming the words of the Attributes are mere unintelligible letters whose meanings even the Prophet ﷺ did not know)—which is a later innovation falsely attributed to the Salaf.',
    quote:
      '“The statement of the people of tafwīḍ [who claim the Salaf consigned the meanings of the Attributes without understanding them] is among the worst statements of the people of innovation and heresy.”',
    quoteAttribution: 'Shaykh al-Islām Ibn Taymiyyah (d. 728H)',
    context:
      'When Rabīʿah ar-Raʾy and Imām Mālik said “al-Istiwāʾ is known (maʿlūm), and the how (al-kayf) is unknown,” they explicitly affirmed knowledge of the meaning and consigned only the modality.',
    aliases: ['tafwid', 'tafweed', 'tafwīḍ', 'mufawwidah'],
    relatedTerms: ['takyif', 'tawil', 'istawa', 'ashariyyah'],
    source: 'Darʾ Taʿāruḍ al-ʿAql wan-Naql, Ibn Taymiyyah (vol. 1, p. 205); al-Fatwā al-Ḥamawiyyah, Ibn Taymiyyah (d. 728H)',
  },
  {
    id: 'istawa',
    term: 'Istawā',
    arabic: 'الِاسْتِوَاء عَلَى العَرْش',
    transliteration: 'al-ʾIstiwāʾ ʿalā al-ʿArsh',
    linguisticRoot: 'س-و-ي — to rise, ascend, settle high above',
    category: 'ʿAqīdah',
    definition:
      'Allāh’s real rising and elevation above His Mighty Throne, affirmed in seven verses of the Qurʾān. Early linguists and exegetes of the Salaf (including Abū al-ʿĀliyah, Mujāhid, and Ibn al-Aʿrābī) rendered istawā ʿalā by four synonymous Arabic verbs: ʿalā (rose high), irtafaʿa (ascended), ṣaʿida (mounted above), and istaqarra (settled high above), in a manner befitting Allāh’s Majesty.',
    quote: '“The Most Merciful rose over the Throne.”',
    quoteAttribution: 'Sūrah Ṭā-Hā (20:5)',
    context:
      'Imām al-Bukhārī recorded the explanations of Abū al-ʿĀliyah (“He rose high”) and Mujāhid (“He ascended over the Throne”) directly inside Kitāb at-Tawḥīd of his Ṣaḥīḥ.',
    aliases: ['istawa', 'istiwa', 'istiwaa', 'istawaa', 'ʾistawā'],
    relatedTerms: ['uluww-fawqiyyah', 'bain-min-khalqih', 'takyif', 'tafwid'],
    source: 'Ṣaḥīḥ al-Bukhārī, Kitāb at-Tawḥīd, Bāb wa Kāna ʿArshuhu ʿalā al-Māʾ (Sulṭāniyyah ed., vol. 9, p. 336); al-Asmāʾ waṣ-Ṣifāt, al-Bayhaqī (d. 458H)',
  },
  {
    id: 'uluww-fawqiyyah',
    term: 'Al-ʿUluww & al-Fawqiyyah',
    arabic: 'العُلُوّ وَالفَوْقِيَّة',
    transliteration: 'al-ʿUluww wal-Fawqiyyah',
    linguisticRoot: 'ع-ل-و / ف-و-ق — loftiness, being above',
    category: 'ʿAqīdah',
    definition:
      'Affirming Allāh’s three-fold loftiness: loftiness of Essence (ʿuluww adh-dhāt—that He Himself is above the seven heavens, above His Throne), loftiness of power and dominance (ʿuluww al-qahr), and loftiness of rank and perfection (ʿuluww al-qadr). Established by over a thousand proofs from the Qurʾān, Sunnah, consensus of the Salaf, sound reason, and innate disposition (fiṭrah).',
    quote:
      '“The Prophet ﷺ asked the slave-girl: ‘Where is Allāh?’ She replied: ‘Above the heaven.’ He asked: ‘Who am I?’ She replied: ‘You are the Messenger of Allāh.’ He said: ‘Free her, for indeed she is a believer.’”',
    quoteAttribution: 'Ṣaḥīḥ Muslim (no. 537)',
    context:
      'Imām adh-Dhahabī authored his landmark monograph “al-ʿUluww lil-ʿAliyy al-Ghaffār” compiling hundreds of narrations from the Companions, Tābiʿīn, and four Imāms affirming Allāh’s loftiness above His Throne.',
    aliases: ['uluww', 'al-uluww', 'fawqiyyah', 'al-fawqiyyah'],
    relatedTerms: ['istawa', 'bain-min-khalqih', 'maiyyah', 'hulul-ittihad'],
    source: 'Ṣaḥīḥ Muslim, no. 537; al-ʿUluww lil-ʿAliyy al-Ghaffār, adh-Dhahabī (d. 748H)',
  },
  {
    id: 'bain-min-khalqih',
    term: 'Bāʾin min Khalqih',
    arabic: 'بَائِنٌ مِنْ خَلْقِهِ',
    transliteration: 'Bāʾin min Khalqih',
    linguisticRoot: 'ب-ي-ن — distinct, separate, clear apart from',
    category: 'ʿAqīdah',
    definition:
      'A precise creedal expression coined by the early Salaf meaning that Allāh is above His Throne, utterly distinct and separate from His creation—nothing of His Essence is inside His creation, nor is anything of His creation inside His Essence—directly refuting the pantheism and indwelling (ḥulūl) of the Jahmiyyah.',
    quote:
      '“How do we know our Lord? He replied: ‘By His being above the seventh heaven, over His Throne, separate and distinct from His creation (bāʾin min khalqih).’”',
    quoteAttribution: 'Imām ʿAbdullāh ibn al-Mubārak (d. 181H)',
    context:
      'This statement was reported by ʿAbdullāh ibn Aḥmad in Kitāb as-Sunnah, ad-Dārimī in ar-Radd ʿalā al-Jahmiyyah, and al-Bayhaqī in al-Asmāʾ waṣ-Ṣifāt, and became a hallmark distinguishing Sunni creed from Jahmī indwelling.',
    aliases: ['bain', 'bain min khalqih', 'bāʾin', 'bāʾin min khalqih'],
    relatedTerms: ['uluww-fawqiyyah', 'hulul-ittihad', 'maiyyah', 'jahmi'],
    source: 'Kitāb as-Sunnah, ʿAbdullāh ibn Aḥmad (vol. 1, p. 174, no. 216); ar-Radd ʿalā al-Jahmiyyah, ad-Dārimī (p. 67, no. 21); al-Asmāʾ waṣ-Ṣifāt, al-Bayhaqī (d. 458H)',
  },
  {
    id: 'maiyyah',
    term: 'Al-Maʿiyyah',
    arabic: 'المَعِيَّة الإِلٰهِيَّة',
    transliteration: 'al-Maʿiyyah (al-ʿĀmmah wal-Khāṣṣah)',
    linguisticRoot: 'م-ع — withness, accompaniment',
    category: 'ʿAqīdah',
    definition:
      'Allāh’s being “with” His creation without mingling or indwelling. The Salaf unanimously distinguished two kinds: (1) General Withness (al-Maʿiyyah al-ʿĀmmah) encompassing all creation by His knowledge, hearing, sight, and authority; and (2) Special Withness (al-Maʿiyyah al-Khāṣṣah) reserved for the Prophets and believers through His aid, protection, guidance, and support.',
    quote:
      '“He is with you wherever you are. And Allāh, of what you do, is Seeing.”',
    quoteAttribution: 'Sūrah al-Ḥadīd (57:4)',
    context:
      'Imām Aḥmad, Sufyān ath-Thawrī, and Ibn ʿAbd al-Barr reported consensus among the Companions and Tābiʿīn that “He is with you” in Sūrah al-Ḥadīd and al-Mujādilah refers to His all-encompassing knowledge while He Himself is above the Throne.',
    aliases: ['maiyyah', 'ma\'iyyah', 'al-maiyyah', 'maʿiyyah'],
    relatedTerms: ['uluww-fawqiyyah', 'bain-min-khalqih', 'hulul-ittihad'],
    source: 'at-Tamhīd, Ibn ʿAbd al-Barr (d. 463H); al-ʿAqīdah al-Wāsiṭiyyah, Ibn Taymiyyah (d. 728H)',
  },
  {
    id: 'hulul-ittihad',
    term: 'Al-Ḥulūl wal-Ittiḥād',
    arabic: 'الحُلُول وَالِاتِّحَاد',
    transliteration: 'al-Ḥulūl wal-ʾIttiḥād (Waḥdat al-Wujūd)',
    linguisticRoot: 'ح-ل-ل / و-ح-د — to dwell inside / to merge into one',
    category: 'ʿAqīdah',
    definition:
      'Two severe forms of disbelief rejected unanimously by Ahl as-Sunnah: al-Ḥulūl claims Allāh’s Essence physically dwells inside creation or inside particular saints (as claimed by early Jahmiyyah and al-Ḥallāj); al-Ittiḥād and Waḥdat al-Wujūd (associated with Ibn ʿArabī) claim Creator and creation are a single unified existence.',
    quote:
      '“Do you feel secure that He Who is above the heaven will not cause the earth to swallow you while it shakes?”',
    quoteAttribution: 'Sūrah al-Mulk (67:16)',
    context:
      'In classical creed, affirming Allāh’s elevation above the Throne (ʿuluww) and His distinction from creation (bāʾin min khalqih) is the primary fortress against both ḥulūl and waḥdat al-wujūd.',
    aliases: ['hulul', 'ittihad', 'wahdat al-wujud', 'ḥulūl', 'ittiḥād'],
    relatedTerms: ['bain-min-khalqih', 'uluww-fawqiyyah', 'jahmi'],
    source: 'ar-Radd ʿalā al-Jahmiyyah, ad-Dārimī (d. 280H); Majmūʿ al-Fatāwā, Ibn Taymiyyah (d. 728H)',
  },
  {
    id: 'nuzul',
    term: 'An-Nuzūl al-Ilāhī',
    arabic: 'النُّزُول الإِلٰهِيّ',
    transliteration: 'an-Nuzūl al-ʾIlāhī',
    linguisticRoot: 'ن-ز-ل — to descend',
    category: 'ʿAqīdah',
    definition:
      'Allāh’s real, voluntary descent to the lowest heaven in the final third of every night, established by mutawātir prophetic narrations. Ahl as-Sunnah affirm it without asking how, without likening it to creaturely movement, and without distorting it to mean “the descent of His command or mercy.”',
    quote:
      '“Our Lord, Blessed and Exalted, descends every night to the lowest heaven when the last third of the night remains, saying: ‘Who is calling upon Me that I may answer him? Who is asking of Me that I may give him? Who is seeking My forgiveness that I may forgive him?’”',
    quoteAttribution: 'Ṣaḥīḥ al-Bukhārī (no. 1145) & Ṣaḥīḥ Muslim (no. 758)',
    context:
      'Imām ad-Dāraquṭnī (d. 385H) devoted an entire book, “Kitāb an-Nuzūl,” to documenting the massive transmission of this ḥadīth from nearly thirty Companions.',
    aliases: ['nuzul', 'an-nuzul', 'nuzūl', 'divine descent'],
    relatedTerms: ['sifat-dhatiyyah-filiyyah', 'ithbat', 'takyif'],
    source: 'Ṣaḥīḥ al-Bukhārī, no. 1145; Ṣaḥīḥ Muslim, no. 758; Kitāb an-Nuzūl, ad-Dāraquṭnī (d. 385H)',
  },
  {
    id: 'sifat-dhatiyyah-filiyyah',
    term: 'Aṣ-Ṣifāt adh-Dhātiyyah wal-Fiʿliyyah',
    arabic: 'الصِّفَات الذَّاتِيَّة وَالفِعْلِيَّة',
    transliteration: 'aṣ-Ṣifāt adh-Dhātiyyah wal-Fiʿliyyah (al-Ikhtiyāriyyah)',
    linguisticRoot: 'ذ-ا-ت / ف-ع-ل — pertaining to Essence / pertaining to Action',
    category: 'ʿAqīdah',
    definition:
      'The classical division of Allāh’s Affirmative Attributes into two types: (1) Attributes of Essence (adh-Dhātiyyah), which never separate from Allāh—such as Life, Knowledge, Power, Hearing, Sight, Face, and Hands; and (2) Attributes of Action / Voluntary Attributes (al-Fiʿliyyah / al-Ikhtiyāriyyah), tied to Allāh’s Will and Wisdom—such as Rising over the Throne (Istiwāʾ), Descending (Nuzūl), Speech (Kalām), Pleasure, and Anger.',
    quote:
      '“Allāh has never ceased speaking whenever He wills.”',
    quoteAttribution: 'Imām Aḥmad ibn Ḥanbal (d. 241H)',
    context:
      'Negation of Allāh’s voluntary Attributes of Action (claiming Allāh cannot act by choice lest “occurrences subsist in Him”) was the root error of Ibn Kullāb and the later Ashʿarī and Māturīdī schools.',
    aliases: ['sifat dhatiyyah', 'sifat filiyyah', 'sifat ikhtiyariyyah', 'attributes of action'],
    relatedTerms: ['ithbat', 'kullabiyyah', 'nuzul', 'lafziyyah'],
    source: 'Majmūʿ al-Fatāwā, Ibn Taymiyyah (vol. 6, pp. 153, 157); al-Fatwā al-Ḥamawiyyah, Ibn Taymiyyah (d. 728H); al-Qawāʿid al-Muthlā, Ibn al-ʿUthaymīn (d. 1421H)',
  },
  {
    id: 'lafziyyah',
    term: 'Al-Lafẓiyyah',
    arabic: 'اللَّفْظِيَّة',
    transliteration: 'al-Lafẓiyyah',
    linguisticRoot: 'ل-ف-ظ — to utter, pronounce',
    category: 'ʿAqīdah',
    definition:
      'A subtle 3rd-century theological controversy centered on the ambiguous phrase “My utterance (lafẓī) of the Qurʾān is created.” Imām Aḥmad censured those who asserted this phrase unrestrictedly because “lafẓ” can denote the Qurʾān itself, while clarifying the distinction between the uncreated Speech of Allāh and the created voice, movements, and ink of the servant.',
    quote:
      '“Whoever says ‘My utterance of the Qurʾān is created’ [intending the Qurʾān] is a Jahmī; and whoever says ‘It is uncreated’ is an innovator.”',
    quoteAttribution: 'Imām Aḥmad ibn Ḥanbal (d. 241H)',
    context:
      'Imām al-Bukhārī authored “Khalq Afʿāl al-ʿIbād” specifically to clarify that the servants’ actions and voices are created, whereas the recited Qurʾān itself is the uncreated Speech of Allāh.',
    aliases: ['lafziyyah', 'lafziyya', 'al-lafziyyah', 'lafẓiyyah'],
    relatedTerms: ['waqifah', 'jahmi', 'sifat-dhatiyyah-filiyyah'],
    source: 'Siyar Aʿlām an-Nubalāʾ, adh-Dhahabī (vol. 11, pp. 288–289); Majmūʿ al-Fatāwā, Ibn Taymiyyah (vol. 12, p. 278); Khalq Afʿāl al-ʿIbād, al-Bukhārī (d. 256H); Kitāb as-Sunnah, ʿAbdullāh ibn Aḥmad (d. 290H)',
  },
  {
    id: 'waqifah',
    term: 'Al-Wāqifah',
    arabic: 'الوَاقِفَة',
    transliteration: 'al-Wāqifah (al-Wāqifiyyah)',
    linguisticRoot: 'و-ق-ف — to halt, suspend judgement',
    category: 'ʿAqīdah',
    definition:
      'Those during and after the Miḥnah (Inquisition) who refused to affirm that the Qurʾān is uncreated, claiming instead: “We say the Qurʾān is the Speech of Allāh, and we halt—we neither say it is created nor uncreated.” The Salaf condemned them severely as concealed Jahmiyyah.',
    quote:
      '“And do not speak in favor of suspending judgement regarding the Qurʾān, as the followers of Jahm said and spoke evasively.”',
    quoteAttribution: 'Imām Abū Bakr ibn Abī Dāwūd (d. 316H), al-Ḥāʾiyyah',
    context:
      'Imām Aḥmad ibn Ḥanbal stated that the one who suspends judgement while knowing the truth is even worse than an open Jahmī because he conceals what he knows.',
    aliases: ['waqifah', 'waqifiyyah', 'al-waqifah', 'wāqifah'],
    relatedTerms: ['lafziyyah', 'jahmi', 'mutazilah'],
    source: 'al-Manẓūmah al-Ḥāʾiyyah, Ibn Abī Dāwūd (line 4); Kitāb ash-Sharīʿah, al-Ājurrī (d. 360H); al-Ibānah al-Kubrā, Ibn Baṭṭah (d. 387H)',
  },
  {
    id: 'maratib-qadar',
    term: 'Marātib al-Qadar',
    arabic: 'مَرَاتِب القَدَر الأَرْبَع',
    transliteration: 'Marātib al-Qadar al-ʾArbaʿ',
    linguisticRoot: 'ق-د-ر — to measure, ordain, decree',
    category: 'ʿAqīdah',
    definition:
      'The four essential pillars of belief in Divine Pre-decree: (1) al-ʿIlm—Allāh’s eternal, all-encompassing knowledge of everything before it occurs; (2) al-Kitābah—His recording all decrees in the Preserved Tablet (al-Lawḥ al-Maḥfūẓ) fifty thousand years before creating the heavens and earth; (3) al-Mashīʾah—His all-pervading Will; and (4) al-Khalq—His creating every essence and action.',
    quote:
      '“Allāh wrote the decrees of creation fifty thousand years before He created the heavens and the earth.”',
    quoteAttribution: 'Ṣaḥīḥ Muslim (no. 2653)',
    context:
      'The early extreme Qadariyyah denied the first two levels (Knowledge and Writing), while the later Qadariyyah and Muʿtazilah denied the third and fourth levels (Will and Creation of human actions).',
    aliases: ['qadar', 'al-qadar', 'maratib al-qadar', 'predestination', 'pre-decree'],
    relatedTerms: ['iradah-kawniyyah-shariyyah', 'qadariyyah', 'jabriyyah'],
    source: 'Ṣaḥīḥ Muslim, no. 2653; Shifāʾ al-ʿAlīl, Ibn al-Qayyim (d. 751H)',
  },
  {
    id: 'iradah-kawniyyah-shariyyah',
    term: 'Al-Irādah al-Kawniyyah & ash-Sharʿiyyah',
    arabic: 'الإِرَادَة الكَوْنِيَّة وَالشَّرْعِيَّة',
    transliteration: 'al-ʾIrādah al-Kawniyyah wash-Sharʿiyyah',
    linguisticRoot: 'ر-و-د — to will, intend, desire',
    category: 'ʿAqīdah',
    definition:
      'A pivotal theological distinction resolving the paradox of evil and human obedience: (1) Universal/Creative Will (al-Irādah al-Kawniyyah) is synonymous with al-Mashīʾah—whatever Allāh wills universally must occur, whether He loves it (faith) or hates it (disbelief created for a wise purpose); (2) Legislative Will (al-Irādah ash-Sharʿiyyah) is synonymous with Allāh’s love and pleasure—it encompasses only what He loves and commands, though humans may obey or disobey it.',
    quote:
      '“Allāh intends for you ease and does not intend for you hardship.” [al-Baqarah: 185] — Legislative Will; “So whoever Allāh wants to guide, He expands his breast to Islām.” [al-Anʿām: 125] — Universal Will.',
    quoteAttribution: 'Sūrah al-Baqarah (2:185) & Sūrah al-Anʿām (6:125)',
    context:
      'Both the Qadariyyah and the Jabriyyah went astray by conflating these two wills into a single concept.',
    aliases: ['iradah', 'iradah kawniyyah', 'iradah shariyyah', 'al-iradah'],
    relatedTerms: ['maratib-qadar', 'qadariyyah', 'jabriyyah'],
    source: 'Minhāj as-Sunnah an-Nabawiyyah, Ibn Taymiyyah (d. 728H); Sharḥ al-ʿAqīdah aṭ-Ṭaḥāwiyyah, Ibn Abī al-ʿIzz (d. 792H)',
  },
  {
    id: 'kalam',
    term: 'ʿIlm al-Kalām',
    arabic: 'عِلْمُ الكَلَام',
    transliteration: 'ʿIlm al-Kalām',
    linguisticRoot: 'ك-ل-م — dialectical speech, disputation',
    category: 'ʿAqīdah',
    definition:
      'Speculative scholastic theology derived from Greek Aristotelian and Neoplatonic metaphysics, used by rationalist factions to argue about Allāh’s Essence, Attributes, and the Unseen by subordinating revelation to philosophical premises (such as the proof of “accidents and bodies”).',
    quote:
      '“My ruling concerning the people of kalām is that they be struck with palm branches and sandals, paraded among the clans and tribes, and it be proclaimed: ‘This is the recompense of one who abandons the Book and the Sunnah and turns to kalām.’”',
    quoteAttribution: 'Imām Muḥammad ibn Idrīs ash-Shāfiʿī (d. 204H)',
    context:
      'Imām Aḥmad, Abū Yūsuf, Mālik, and ash-Shāfiʿī were unanimous in warning students away from speculative kalām, observing that its practitioners end in confusion and doubt.',
    aliases: ['kalam', 'kalaam', 'ilm al-kalam', 'mutakallimun', 'kalām'],
    relatedTerms: ['mutazilah', 'ashariyyah', 'kullabiyyah'],
    source: 'Manāqib ash-Shāfiʿī, al-Bayhaqī (vol. 1, p. 462); Jāmiʿ Bayān al-ʿIlm wa-Faḍlihi, Ibn ʿAbd al-Barr (vol. 2, p. 941); Dhamm al-Kalām wa Ahlih, Abū Ismāʿīl al-Harawī (d. 481H)',
  },
  {
    id: 'ruyah',
    term: 'Ruʾyatullāh',
    arabic: 'رُؤْيَةُ اللهِ فِي الآخِرَة',
    transliteration: 'Ruʾyatullāh',
    linguisticRoot: 'ر-أ-ي — to see with the eyes',
    category: 'ʿAqīdah',
    definition:
      'The believers’ literal visual beholding of Allāh with their physical eyes on the plains of Resurrection and eternally in Paradise—without encompassing Him (iḥāṭah) and without modality. It is the supreme bliss of Paradise, confirmed by mutawātir narrations and denied only by the Jahmiyyah, Muʿtazilah, Khawārij, and Rāfiḍah.',
    quote:
      '“Indeed, you will see your Lord with your own eyes just as you see this full moon, having no crowding or difficulty in seeing Him.”',
    quoteAttribution: 'Ṣaḥīḥ al-Bukhārī (no. 554) & Ṣaḥīḥ Muslim (no. 633)',
    context:
      'Imām ash-Shāfiʿī deduced the believers’ seeing of Allāh from the verse “Nay! Surely they [the disbelievers] will be veiled from their Lord that Day” [al-Muṭaffifīn: 15]: since the wicked are veiled in wrath, the righteous will behold Him in grace.',
    aliases: ['ruyah', 'ru\'yah', 'ruʾyah', 'ruyatullah', 'beatific vision'],
    relatedTerms: ['mutawatir', 'jahmi', 'mutazilah'],
    source: 'Ṣaḥīḥ al-Bukhārī, no. 554; Ṣaḥīḥ Muslim, no. 633; Kitāb ar-Ruʾyah, ad-Dāraquṭnī (d. 385H); Kitāb ash-Sharīʿah, al-Ājurrī (d. 360H)',
  },
  {
    id: 'barzakh',
    term: 'Al-Barzakh',
    arabic: 'البَرْزَخ',
    transliteration: 'al-Barzakh',
    linguisticRoot: 'ب-ر-ز-خ — barrier, partition between two realms',
    category: 'ʿAqīdah',
    definition:
      'The intermediate realm separating this worldly life from the Day of Resurrection, commencing at death. Within al-Barzakh occur the questioning of the two angels (Munkar and Nakīr) and either the bliss of the grave or its punishment, experienced by both soul and body in a manner particular to that realm.',
    quote:
      '“And behind them is a barrier (barzakh) until the Day they are resurrected.”',
    quoteAttribution: 'Sūrah al-Muʾminūn (23:100)',
    context:
      'Affirming the questioning, bliss, and punishment of the grave is a defining hallmark of Ahl as-Sunnah in every classical creedal treatise, in opposition to the Muʿtazilah who denied it.',
    aliases: ['barzakh', 'al-barzakh', 'adhab al-qabr', 'punishment of the grave'],
    relatedTerms: ['mizan', 'sirat', 'hawd'],
    source: 'Ṣaḥīḥ al-Bukhārī, no. 1374; Kitāb ar-Rūḥ, Ibn al-Qayyim (d. 751H)',
  },
  {
    id: 'mizan',
    term: 'Al-Mīzān',
    arabic: 'المِيزَان',
    transliteration: 'al-Mīzān',
    linguisticRoot: 'و-ز-ن — to weigh',
    category: 'ʿAqīdah',
    definition:
      'The real, physical Balance possessing two actual scales and a tongue, erected on the Day of Resurrection to weigh the deeds, the scrolls of deeds, and the people themselves with absolute justice—rejected as a mere metaphor for “justice” only by the Muʿtazilah.',
    quote:
      '“And We shall set up the scales of justice for the Day of Resurrection, so no soul will be wronged in the least; even if it be the weight of a mustard seed, We will bring it forth.”',
    quoteAttribution: 'Sūrah al-Anbiyāʾ (21:47)',
    context:
      'The Prophet ﷺ affirmed in the ḥadīth of the Card (al-Biṭāqah) that the testimony “Lā ilāha illā Allāh” will outweigh ninety-nine scrolls of sins stretching as far as the eye can see.',
    aliases: ['mizan', 'meezan', 'mīzān', 'al-mizan'],
    relatedTerms: ['sirat', 'hawd', 'shafaah'],
    source: 'Jāmiʿ at-Tirmidhī, no. 2639; Sharḥ as-Sunnah, al-Muzanī (d. 264H)',
  },
  {
    id: 'sirat',
    term: 'Aṣ-Ṣirāṭ',
    arabic: 'الصِّرَاط',
    transliteration: 'aṣ-Ṣirāṭ',
    linguisticRoot: 'ص-ر-ط — clear road, path',
    category: 'ʿAqīdah',
    definition:
      'The actual bridge stretched across the back of Jahannam (Hellfire) over which mankind must pass toward Paradise. Prophetic narrations describe it as slippery, sharper than a sword, finer than a hair, flanked by iron hooks that snatch those decreed for punishment; believers traverse it at speeds matching the strength of their faith and deeds.',
    quote:
      '“Then the bridge will be laid across Hellfire, and intercession will be permitted; they will say: ‘O Allāh, keep us safe! Keep us safe!’”',
    quoteAttribution: 'Ṣaḥīḥ al-Bukhārī (no. 7437) & Ṣaḥīḥ Muslim (no. 183)',
    context:
      'Ibn al-Qayyim observed that whoever holds firm to the straight path (aṣ-ṣirāṭ al-mustaqīm) of the Sunnah in this life will find his feet firm upon the Ṣirāṭ in the Hereafter.',
    aliases: ['sirat', 'siraat', 'ṣirāṭ', 'as-sirat'],
    relatedTerms: ['mizan', 'hawd', 'shafaah'],
    source: 'Ṣaḥīḥ al-Bukhārī, no. 7437; Ṣaḥīḥ Muslim, no. 183; Sharḥ al-ʿAqīdah aṭ-Ṭaḥāwiyyah, Ibn Abī al-ʿIzz (d. 792H)',
  },
  {
    id: 'hawd',
    term: 'Al-Ḥawḍ',
    arabic: 'الحَوْض المَوْرُود',
    transliteration: 'al-Ḥawḍ al-Mawrūd',
    linguisticRoot: 'ح-و-ض — basin, reservoir',
    category: 'ʿAqīdah',
    definition:
      'The vast, real basin bestowed upon the Prophet Muḥammad ﷺ on the plains of Resurrection, fed by two spouts from the river al-Kawthar in Paradise. Its water is whiter than milk, sweeter than honey, and its vessels outnumber the stars; whoever drinks from it once will never thirst again.',
    quote:
      '“I will precede you to the Ḥawḍ. Whoever passes by it will drink, and whoever drinks will never thirst again. Yet men whom I recognize and who recognize me will be brought, then a barrier will be placed between me and them, and it will be said: ‘You do not know what they innovated after you.’”',
    quoteAttribution: 'Ṣaḥīḥ al-Bukhārī (no. 6583) & Ṣaḥīḥ Muslim (no. 2290)',
    context:
      'This mutawātir narration (reported by over fifty Companions) stands as one of the gravest warnings against religious innovation (bidʿah).',
    aliases: ['hawd', 'howd', 'ḥawḍ', 'al-hawd', 'kawthar'],
    relatedTerms: ['bidah', 'sirat', 'shafaah'],
    source: 'Ṣaḥīḥ al-Bukhārī, no. 6583; Ṣaḥīḥ Muslim, no. 2290; al-Baʿth wan-Nushūr, al-Bayhaqī (d. 458H)',
  },
  {
    id: 'shafaah',
    term: 'Ash-Shafāʿah al-ʿUẓmā',
    arabic: 'الشَّفَاعَة العُظْمَى',
    transliteration: 'ash-Shafāʿah al-ʿUẓmā',
    linguisticRoot: 'ش-ف-ع — to pair, mediate on behalf of another',
    category: 'ʿAqīdah',
    definition:
      'The Great Intercession uniquely granted to the Prophet Muḥammad ﷺ on the Day of Judgement (al-Maqām al-Maḥmūd) to commence the Reckoning after Ādam, Nūḥ, Ibrāhīm, Mūsā, and ʿĪsā excuse themselves. Valid intercession in Islām requires two absolute conditions: Allāh’s permission for the intercessor and His pleasure with the one interceded for (exclusively the people of Tawḥīd).',
    quote:
      '“My intercession is for the committers of major sins from my Ummah.”',
    quoteAttribution: 'Sunan Abī Dāwūd (no. 4739) & Jāmiʿ at-Tirmidhī (no. 2435)',
    context:
      'Affirming the Prophet’s intercession for sinful monotheists refutes the Khawārij and Muʿtazilah, who claimed major sinners abide eternally in Hellfire.',
    aliases: ['shafaah', 'shafaa', 'shafa\'ah', 'shafāʿah', 'intercession'],
    relatedTerms: ['khawarij', 'mutazilah', 'tawhid'],
    source: 'Ṣaḥīḥ al-Bukhārī, no. 4712; Sunan Abī Dāwūd, no. 4739; Jāmiʿ at-Tirmidhī, no. 2435',
  },
  {
    id: 'mithaq',
    term: 'Al-Mīthāq',
    arabic: 'المِيثَاق (عَالَم الذَّرّ)',
    transliteration: 'al-Mīthāq',
    linguisticRoot: 'و-ث-ق — binding covenant, solemn pledge',
    category: 'ʿAqīdah',
    definition:
      'The Primordial Covenant taken by Allāh from the entire progeny of Ādam when He drew them forth from his loins and made them bear witness to His sole Lordship—planting the innate recognition of Tawḥīd (al-fiṭrah) within every human soul.',
    quote:
      '“And when your Lord took from the children of Ādam—from their loins—their descendants and made them testify concerning themselves: ‘Am I not your Lord?’ They said: ‘Yes, we have testified.’”',
    quoteAttribution: 'Sūrah al-Aʿrāf (7:172)',
    context:
      'Classical exegetes such as aṭ-Ṭabarī and Ibn Kathīr cited authentic narrations from Ibn ʿAbbās and Ubayy ibn Kaʿb affirming this covenant alongside the Prophet’s ḥadīth that every child is born upon the fiṭrah.',
    aliases: ['mithaq', 'meethaq', 'mīthāq', 'primordial covenant'],
    relatedTerms: ['tawhid', 'maratib-qadar'],
    source: 'Sūrah al-Aʿrāf (7:172); Tafsīr aṭ-Ṭabarī & Tafsīr Ibn Kathīr (under 7:172)',
  },

  // =========================================================================
  // ḤADĪTH SCIENCES — MUṢṬALAḤ, RIJĀL & ʿILAL
  // =========================================================================
  {
    id: 'athar',
    term: 'Athar',
    arabic: 'الأَثَر',
    transliteration: 'ʾAthar (pl. ʾĀthār)',
    linguisticRoot: 'أ-ث-ر — trace, footprint, vestige left behind',
    category: 'Ḥadīth',
    definition:
      'Literally a “trace” or “remnant.” Among the scholars of Khurāsān and jurists, athar specifically refers to a narration halted at a Companion (mawqūf) or Successor (maqṭūʿ), whereas many early Imāms of Ḥadīth use it broadly to encompass both prophetic traditions (ḥadīth) and narrations of the Salaf.',
    quote:
      '“Indeed, this knowledge is religion, so look carefully from whom you take your religion.”',
    quoteAttribution: 'Muḥammad ibn Sīrīn (d. 110H), Muqaddimah Ṣaḥīḥ Muslim',
    context:
      'The phrase “Ahl al-Athar” (People of Transmitted Narrations) became a badge of honor for the followers of the Sunnah who took their religion from authentic reports rather than speculative opinion.',
    aliases: ['athar', 'aathar', 'aathaar', 'athaar', 'athār', 'ʾāthār'],
    relatedTerms: ['isnad', 'marfu-mawquf-maqtu', 'sunnah'],
    source: 'Muqaddimah Ṣaḥīḥ Muslim (ed. ʿAbd al-Bāqī, vol. 1, p. 14); Nuzhat an-Naẓar, Ibn Ḥajar al-ʿAsqalānī (d. 852H); Tadrīb ar-Rāwī, as-Suyūṭī (d. 911H)',
  },
  {
    id: 'isnad',
    term: 'Isnād',
    arabic: 'الإِسْنَاد (السَّنَد)',
    transliteration: 'ʾIsnād (Sanad)',
    linguisticRoot: 'س-ن-د — to lean upon, support, trace back',
    category: 'Ḥadīth',
    definition:
      'The unbroken chain of narrators transmitting a text (matn) back to its speaker. Uniquely preserved by the Islamic Ummah, the isnād is the epistemological backbone by which authentic revelation is separated from fabrication and distortion.',
    quote:
      '“The isnād is part of the religion; were it not for the isnād, whoever wished would say whatever he wished.”',
    quoteAttribution: 'Imām ʿAbdullāh ibn al-Mubārak (d. 181H)',
    context:
      'Muḥammad ibn Sīrīn (d. 110H) noted that after the fitnah (civil strife and emergence of sects), scholars demanded: “Name for us your men”—taking from Ahl as-Sunnah and rejecting the people of innovation.',
    aliases: ['isnad', 'sanad', 'isnād', 'chain of narration'],
    relatedTerms: ['jarh-tadil', 'ilal', 'tadlis'],
    source: 'Muqaddimah Ṣaḥīḥ Muslim, Bāb Bayān anna al-Isnād min ad-Dīn (ed. ʿAbd al-Bāqī, vol. 1, p. 15)',
  },
  {
    id: 'jarh-tadil',
    term: 'Al-Jarḥ wat-Taʿdīl',
    arabic: 'الجَرْح وَالتَّعْدِيل',
    transliteration: 'al-Jarḥ wat-Taʿdīl',
    linguisticRoot: 'ج-ر-ح / ع-د-ل — to critique/wound / to declare upright',
    category: 'Ḥadīth',
    definition:
      'The rigorous biographical science of scrutinizing ḥadīth narrators in two dimensions: moral integrity (ʿadālah) and precision of memory or written preservation (ḍabṭ). Its governing rule is that a detailed, substantiated criticism (al-jarḥ al-mufassar) takes precedence over a general commendation (at-taʿdīl al-mubham) because the critic possesses additional knowledge.',
    quote:
      '“Indeed, we speak critically of people who may well have unpacked their saddles in Paradise more than two hundred years ago.”',
    quoteAttribution: 'Imām Yaḥyā ibn Maʿīn (d. 233H)',
    context:
      'Masters of this discipline include Shuʿbah ibn al-Ḥajjāj, Yaḥyā ibn Saʿīd al-Qaṭṭān, Yaḥyā ibn Maʿīn, ʿAlī ibn al-Madīnī, Imām Aḥmad, al-Bukhārī, Abū Zurʿah, and Abū Ḥātim ar-Rāzī.',
    aliases: ['jarh', 'tadil', 'jarh wa tadil', 'jarh wa-tadil', 'jarḥ', 'taʿdīl'],
    relatedTerms: ['isnad', 'ilal', 'majhul', 'ikhtilat'],
    source: 'Siyar Aʿlām an-Nubalāʾ, adh-Dhahabī (vol. 11, p. 95); ʿUlūm al-Ḥadīth, Ibn aṣ-Ṣalāḥ (Type 61, p. 390); Taqdimat al-Jarḥ wat-Taʿdīl, Ibn Abī Ḥātim ar-Rāzī (d. 327H); al-Kifāyah fī ʿIlm ar-Riwāyah, al-Khaṭīb al-Baghdādī (d. 463H)',
  },
  {
    id: 'ilal',
    term: 'ʿIlal al-Ḥadīth',
    arabic: 'عِلَلُ الحَدِيث',
    transliteration: 'ʿIlal al-Ḥadīth (sg. ʿIllah)',
    linguisticRoot: 'ع-ل-ل — hidden malady, subtle defect',
    category: 'Ḥadīth',
    definition:
      'The most exacting and subtle branch of ḥadīth criticism: uncovering concealed flaws in a narration whose outward chain appears completely sound and connected—such as a hidden break (irsāl khafī), the mistaken elevation of a Companion’s statement to the Prophet ﷺ (rafʿ al-mawqūf), or the conflation of two separate reports.',
    quote:
      '“To understand a single hidden defect (ʿillah) in a ḥadīth is more beloved to me than writing down twenty new ḥadīths that I do not possess.”',
    quoteAttribution: 'Imām ʿAbd ar-Raḥmān ibn Mahdī (d. 198H)',
    context:
      'Detected only by gathering every chain (ṭuruq) of a narration and comparing the wording of the senior memorized students, as mastered by ʿAlī ibn al-Madīnī, al-Bukhārī, Abū Ḥātim, and ad-Dāraquṭnī.',
    aliases: ['ilal', 'illah', 'ilal al-hadith', 'ʿilal', 'ʿillah'],
    relatedTerms: ['shadhdh-mahfuz', 'mudtarib', 'mudraj', 'itibar-mutabaah-shahid'],
    source: 'Maʿrifat ʿUlūm al-Ḥadīth, al-Ḥākim an-Naysābūrī (p. 112); Sharḥ ʿIlal at-Tirmidhī, Ibn Rajab (vol. 1, p. 199)',
  },
  {
    id: 'mutawatir',
    term: 'Mutawātir',
    arabic: 'المُتَوَاتِر',
    transliteration: 'Mutawātir',
    linguisticRoot: 'و-ت-ر — successive, arriving wave after wave',
    category: 'Ḥadīth',
    definition:
      'A narration reported in every generation of its chain by such a large and diverse multitude of narrators that customary human collusion upon a lie is impossible, grounded in direct sensory perception (hearing or seeing). It yields immediate, necessary certainty (ʿilm ḍarūrī) and divides into verbatim (lafẓī) and thematic (maʿnawī).',
    quote:
      '“Whoever lies upon me deliberately, let him take his seat in the Hellfire.”',
    quoteAttribution: 'Mutawātir Ḥadīth — Ṣaḥīḥ al-Bukhārī (no. 107) & Ṣaḥīḥ Muslim (no. 3)',
    context:
      'Examples of thematic mutawātir reports include wiping over leather socks (al-masḥ ʿalā al-khuffayn), the Ḥawḍ, the Ruʾyah of Allāh, and raising the hands in supplication.',
    aliases: ['mutawatir', 'mutawaatir', 'mutawātir'],
    relatedTerms: ['ahad', 'ruyah', 'mash-khuffayn'],
    source: 'Ṣaḥīḥ al-Bukhārī, no. 107; Ṣaḥīḥ Muslim, no. 3; Nuzhat an-Naẓar, Ibn Ḥajar (d. 852H); Naẓm al-Mutanāthir, al-Kattānī (d. 1345H)',
  },
  {
    id: 'ahad',
    term: 'Khabar al-Āḥād',
    arabic: 'خَبَرُ الآحَاد',
    transliteration: 'Khabar al-ʾĀḥād',
    linguisticRoot: 'أ-ح-د — solitary, singular',
    category: 'Ḥadīth',
    definition:
      'Any narration that does not reach the numerical threshold of mutawātir, subdivided into Mashhūr (three or more narrators per tier), ʿAzīz (at least two), and Gharīb (a single narrator at some tier). Authentic āḥād reports are binding proof in both ʿAqīdah and Fiqh by the consensus of the Salaf.',
    quote:
      '“The Prophet ﷺ sent Muʿādh ibn Jabal alone to Yemen and commanded him: ‘Let the first thing to which you call them be that they single out Allāh in worship.’”',
    quoteAttribution: 'Ṣaḥīḥ al-Bukhārī (no. 7372) & Ṣaḥīḥ Muslim (no. 19)',
    context:
      'Sending a single trustworthy Companion to teach the foundations of Tawḥīd proves decisively against the Muʿtazilah and later Ashʿarīs that authentic āḥād narrations establish creed.',
    aliases: ['ahad', 'aahaad', 'khabar al-ahad', 'āḥād'],
    relatedTerms: ['mutawatir', 'isnad', 'ijma'],
    source: 'Ṣaḥīḥ al-Bukhārī, no. 7372; Ṣaḥīḥ Muslim, no. 19; ar-Risālah, Imām ash-Shāfiʿī (d. 204H); Mukhtaṣar aṣ-Ṣawāʿiq al-Mursalah, Ibn al-Qayyim (d. 751H)',
  },
  {
    id: 'tadlis',
    term: 'Tadlīs',
    arabic: 'التَّدْلِيس',
    transliteration: 'Tadlīs',
    linguisticRoot: 'د-ل-س — darkness, obscuring a flaw in merchandise',
    category: 'Ḥadīth',
    definition:
      'Concealing an imperfection in an isnād to make it appear higher or cleaner than it is. Its main forms are: (1) Tadlīs al-Isnād—narrating from a teacher one met using an ambiguous formula like “ʿan” (from) for a report one actually heard via an unmentioned intermediary; (2) Tadlīs at-Taswiyah (the gravest form)—dropping a weak narrator between two trustworthy ones; and (3) Tadlīs ash-Shuyūkh—calling a teacher by an unfamiliar kunyah or title.',
    quote: '“Tadlīs is the brother of lying.”',
    quoteAttribution: 'Imām Shuʿbah ibn al-Ḥajjāj (d. 160H)',
    context:
      'A known mudallis’s report with “ʿan” (ʿanʿanah) is not accepted unless he explicitly states direct hearing (“ḥaddathanā” or “samiʿtu”), except in the case of rare, mild mudallisūn evaluated by the Imāms.',
    aliases: ['tadlis', 'tadlees', 'tadlīs', 'mudallis'],
    relatedTerms: ['isnad', 'ilal', 'munqati-mudal'],
    source: 'Muqaddimah Ibn aṣ-Ṣalāḥ (Type 12, p. 74–75); al-Kifāyah fī ʿIlm ar-Riwāyah, al-Khaṭīb al-Baghdādī (p. 508); Taʿrīf Ahl at-Taqdīs, Ibn Ḥajar (d. 852H)',
  },
  {
    id: 'mursal',
    term: 'Mursal',
    arabic: 'المُرْسَل',
    transliteration: 'Mursal',
    linguisticRoot: 'ر-س-ل — to let loose, leave unattached',
    category: 'Ḥadīth',
    definition:
      'A narration in which a Successor (Tābiʿī) directly says “The Messenger of Allāh ﷺ said…” while omitting the Companion (and possibly another Tābiʿī) between himself and the Prophet ﷺ. Because the dropped intermediary might be an unknown or weak Tābiʿī, the majority of ḥadīth scholars classify mursal reports as weak unless corroborated by another chain or accepted by the early Ummah.',
    quote:
      '“The mursal report, in the foundation of our view and the view of the people of knowledge of narrations, is not an independent proof.”',
    quoteAttribution: 'Imām Muslim ibn al-Ḥajjāj (d. 261H)',
    context:
      'Imām ash-Shāfiʿī accepted the mursal of senior Tābiʿīn like Saʿīd ibn al-Musayyib only when corroborated by a connected chain, another mursal from different teachers, a Companion’s verdict, or the consensus of scholars.',
    aliases: ['mursal', 'mursāl', 'irsal'],
    relatedTerms: ['munqati-mudal', 'muallaq', 'itibar-mutabaah-shahid'],
    source: 'Muqaddimah Ṣaḥīḥ Muslim (ed. ʿAbd al-Bāqī, vol. 1, p. 30); ar-Risālah, Imām ash-Shāfiʿī (d. 204H)',
  },
  {
    id: 'muallaq',
    term: 'Muʿallaq',
    arabic: 'المُعَلَّق',
    transliteration: 'Muʿallaq',
    linguisticRoot: 'ع-ل-ق — suspended, hanging from above',
    category: 'Ḥadīth',
    definition:
      'A narration from which one or more consecutive narrators have been omitted from the very beginning of the chain (the collector’s side)—even up to omitting the entire chain. Famous in the chapter headings of Ṣaḥīḥ al-Bukhārī, where decisive active wording (ṣīghat al-jazm, e.g. “qāla”) signals soundness up to the cited person, while passive wording (ṣīghat at-tamrīḍ, e.g. “yudhkaru”) signals that the chain requires verification.',
    context:
      'al-Ḥāfiẓ Ibn Ḥajar al-ʿAsqalānī traced and connected every single muʿallaq narration in Ṣaḥīḥ al-Bukhārī in his monumental work “Taghlīq at-Taʿlīq.”',
    aliases: ['muallaq', 'mu\'allaq', 'muʿallaq', 'ta\'liq'],
    relatedTerms: ['mursal', 'munqati-mudal', 'isnad'],
    source: 'Hady as-Sārī (Muqaddimah Fatḥ al-Bārī) & Taghlīq at-Taʿlīq, Ibn Ḥajar (d. 852H); Muqaddimah Ibn aṣ-Ṣalāḥ (d. 643H)',
  },
  {
    id: 'munqati-mudal',
    term: 'Munqaṭiʿ & Muʿḍal',
    arabic: 'المُنْقَطِع وَالمُعْضَل',
    transliteration: 'Munqaṭiʿ & Muʿḍal',
    linguisticRoot: 'ق-ط-ع / ع-ض-ل — severed / compounded difficulty',
    category: 'Ḥadīth',
    definition:
      'Two categories of broken chains (saqṭ fī al-isnād): Munqaṭiʿ is a chain missing a single narrator (or non-consecutive narrators) anywhere in the middle; Muʿḍal is a more severe break in which two or more consecutive narrators are dropped together from the chain. Both render a narration weak unless independently corroborated.',
    context:
      'Early scholars such as al-Bukhārī and Ibn Abī Ḥātim often used “mursal” and “munqaṭiʿ” interchangeably for any broken chain before later terminology sharpened the distinction.',
    aliases: ['munqati', 'mudal', 'munqaṭiʿ', 'muʿḍal'],
    relatedTerms: ['mursal', 'muallaq', 'tadlis'],
    source: 'Muqaddimah Ibn aṣ-Ṣalāḥ (d. 643H); Nuzhat an-Naẓar, Ibn Ḥajar (d. 852H)',
  },
  {
    id: 'shadhdh-mahfuz',
    term: 'Shādhdh & Maḥfūẓ',
    arabic: 'الشَّاذّ وَالمَحْفُوظ',
    transliteration: 'Shādhdh & Maḥfūẓ',
    linguisticRoot: 'ش-ذ-ذ / ح-ف-ظ — anomalous / well-preserved',
    category: 'Ḥadīth',
    definition:
      'Shādhdh (anomalous) is a report transmitted by an acceptable, trustworthy narrator that contradicts a stronger narrator or a larger group of reliable narrators; the stronger opposing version is called Maḥfūẓ (preserved). Freedom from shudhūdh is one of the five mandatory conditions of a ṣaḥīḥ ḥadīth.',
    quote:
      '“The shādhdh is not that a trustworthy narrator reports what others did not; rather, the shādhdh is that a trustworthy narrator reports a ḥadīth contradicting what the people have reported.”',
    quoteAttribution: 'Imām Muḥammad ibn Idrīs ash-Shāfiʿī (d. 204H)',
    context:
      'Even an upright narrator can suffer an occasional slip of memory; comparing his report against peers exposes the shādhdh.',
    aliases: ['shadhdh', 'shadh', 'mahfuz', 'shādhdh', 'maḥfūẓ'],
    relatedTerms: ['munkar-maruf', 'ilal', 'mudtarib'],
    source: 'Maʿrifat ʿUlūm al-Ḥadīth, al-Ḥākim (Type 28, p. 119); Nuzhat an-Naẓar, Ibn Ḥajar (d. 852H)',
  },
  {
    id: 'munkar-maruf',
    term: 'Munkar & Maʿrūf',
    arabic: 'المُنْكَر وَالمَعْرُوف',
    transliteration: 'Munkar & Maʿrūf',
    linguisticRoot: 'ن-ك-ر / ع-ر-ف — denounced/unfamiliar / recognized',
    category: 'Ḥadīth',
    definition:
      'In later ḥadīth terminology (Ibn Ḥajar), Munkar is a report transmitted by a weak narrator contradicting a trustworthy narrator (whose version is Maʿrūf). Among the early Imāms (Imām Aḥmad, al-Bukhārī, Abū Ḥātim), Munkar also denoted any unsupported solitary narration (tafarrud) by a weak narrator—or an odd uncorroborated report lacking precedent.',
    context:
      'Understanding the broader early usage of munkar is essential when reading al-Bukhārī’s at-Tārīkh al-Kabīr, Imām Muslim’s Introduction to his Ṣaḥīḥ, or Imām Aḥmad’s ʿIlal.',
    aliases: ['munkar', 'maruf', 'maʿrūf', 'munkar al-hadith'],
    relatedTerms: ['shadhdh-mahfuz', 'ilal', 'jarh-tadil'],
    source: 'Nuzhat an-Naẓar, Ibn Ḥajar (d. 852H); Sharḥ ʿIlal at-Tirmidhī, Ibn Rajab (d. 795H)',
  },
  {
    id: 'mudraj',
    term: 'Mudraj',
    arabic: 'المُدْرَج',
    transliteration: 'Mudraj (al-Matn & al-Isnād)',
    linguisticRoot: 'د-ر-ج — to fold into, insert inside',
    category: 'Ḥadīth',
    definition:
      'An explanatory remark, gloss, or wording spoken by a Companion or later narrator that inadvertently merges into the prophetic text (mudraj al-matn) without a separating phrase—or an isnād inadvertently stitched onto another text (mudraj al-isnād).',
    context:
      'In his landmark work “al-Faṣl lil-Waṣl al-Mudraj fī an-Naql,” al-Khaṭīb al-Baghdādī demonstrated through parallel chains (including Ṣaḥīḥ al-Bukhārī no. 165) that in Abū Hurayrah’s narration “Complete the wuḍūʾ! Woe to the heels from the Fire,” the opening exhortation “Complete the wuḍūʾ” was Abū Hurayrah’s own remark, while “Woe to the heels from the Fire” is the prophetic wording.',
    aliases: ['mudraj', 'idraj', 'interpolation'],
    relatedTerms: ['ilal', 'shadhdh-mahfuz', 'mudtarib'],
    source: 'al-Faṣl lil-Waṣl al-Mudraj fī an-Naql, al-Khaṭīb al-Baghdādī (d. 463H); Ṣaḥīḥ al-Bukhārī, no. 165',
  },
  {
    id: 'mudtarib',
    term: 'Muḍṭarib',
    arabic: 'المُضْطَرِب',
    transliteration: 'Muḍṭarib',
    linguisticRoot: 'ض-ر-ب — agitated, colliding back and forth',
    category: 'Ḥadīth',
    definition:
      'A narration transmitted through conflicting versions (in its chain or wording) that are equal in strength and cannot be reconciled nor can one be weighed over the other. This unresolved instability indicates poor preservation and renders the report weak.',
    context:
      'If one version can be decisively preferred (tarjīḥ) through stronger memory or longer companionship with the teacher, the ruling shifts from muḍṭarib to preferring the stronger chain.',
    aliases: ['mudtarib', 'idtirab', 'muḍṭarib'],
    relatedTerms: ['ilal', 'shadhdh-mahfuz', 'ikhtilat'],
    source: 'Nuzhat an-Naẓar, Ibn Ḥajar (d. 852H); Muqaddimah Ibn aṣ-Ṣalāḥ (d. 643H)',
  },
  {
    id: 'marfu-mawquf-maqtu',
    term: 'Marfūʿ, Mawqūf & Maqṭūʿ',
    arabic: 'المَرْفُوع وَالمَوْقُوف وَالمَقْطُوع',
    transliteration: 'Marfūʿ, Mawqūf & Maqṭūʿ',
    linguisticRoot: 'ر-ف-ع / و-ق-ف / ق-ط-ع — elevated / halted / severed',
    category: 'Ḥadīth',
    definition:
      'The three classifications of a narration by its ultimate speaker: (1) Marfūʿ—attributed directly to the Prophet ﷺ (statement, action, approval, or description); (2) Mawqūf—attributed to a Companion (Ṣaḥābī), which takes the legal ruling of marfūʿ (ḥukm ar-rafʿ) when it speaks of the Unseen beyond personal opinion and the Companion is not known for narrating from the People of the Book; and (3) Maqṭūʿ—attributed to a Successor (Tābiʿī) or one after them.',
    context:
      'Do not confuse Maqṭūʿ (a statement of a Tābiʿī, referring to the text’s speaker) with Munqaṭiʿ (a broken chain, referring to the isnād).',
    aliases: ['marfu', 'mawquf', 'maqtu', 'marfūʿ', 'mawqūf', 'maqṭūʿ'],
    relatedTerms: ['athar', 'isnad', 'munqati-mudal'],
    source: 'Nuzhat an-Naẓar, Ibn Ḥajar (d. 852H); Muqaddimah Ibn aṣ-Ṣalāḥ (d. 643H)',
  },
  {
    id: 'itibar-mutabaah-shahid',
    term: 'Al-Iʿtibār, al-Mutābaʿah & ash-Shāhid',
    arabic: 'الِاعْتِبَار وَالمُتَابَعَة وَالشَّاهِد',
    transliteration: 'al-ʾIʿtibār, al-Mutābaʿah wash-Shāhid',
    linguisticRoot: 'ع-ب-ر / ت-ب-ع / ش-ه-د — cross-examining / following / witnessing',
    category: 'Ḥadīth',
    definition:
      'The methodology of corroborating chains: al-Iʿtibār is the process of searching across collections to see if a solitary narrator is backed up; al-Mutābaʿah is a parallel supporting chain from the same Companion (either full [tāmmah] or partial [qāṣirah]); and ash-Shāhid is a corroborating narration with the same meaning transmitted through a different Companion.',
    quote:
      '“When all the pathways of a topic are not gathered together, its error will not become clear.”',
    quoteAttribution: 'Imām ʿAlī ibn al-Madīnī (d. 234H)',
    context:
      'Mildly weak narrations (due to slight memory lapses, never lying or severe error) can rise to Ḥasan li-Ghayrih through valid mutābaʿāt and shawāhid.',
    aliases: ['itibar', 'mutabaah', 'shahid', 'shawahid', 'iʿtibār', 'mutābaʿah', 'shāhid'],
    relatedTerms: ['isnad', 'ilal', 'mursal'],
    source: 'al-Jāmiʿ li-Akhlāq ar-Rāwī, al-Khaṭīb al-Baghdādī (vol. 2, p. 212, no. 1641); Nuzhat an-Naẓar, Ibn Ḥajar (d. 852H)',
  },
  {
    id: 'majhul',
    term: 'Al-Majhūl (al-ʿAyn & al-Ḥāl)',
    arabic: 'المَجْهُول (مَجْهُول العَيْن وَالحَال)',
    transliteration: 'Majhūl al-ʿAyn & Majhūl al-Ḥāl (Mastūr)',
    linguisticRoot: 'ج-ه-ل — unknown, unverified',
    category: 'Ḥadīth',
    definition:
      'A narrator whose reliability cannot be verified: (1) Majhūl al-ʿAyn (unknown in identity) is one from whom only a single student narrates and who received no accreditation from the critics; (2) Majhūl al-Ḥāl / Mastūr (unknown in inner status) is one from whom two or more students narrate, yet no Imām explicitly attested to his trustworthiness.',
    context:
      'Scholars exercise caution with Ibn Ḥibbān’s “ath-Thiqāt” because he routinely included mastūr narrators unknown to other critics.',
    aliases: ['majhul', 'majhool', 'mastur', 'majhūl'],
    relatedTerms: ['jarh-tadil', 'isnad', 'ikhtilat'],
    source: 'al-Kifāyah fī ʿIlm ar-Riwāyah, al-Khaṭīb al-Baghdādī (d. 463H); Nuzhat an-Naẓar, Ibn Ḥajar (d. 852H)',
  },
  {
    id: 'ikhtilat',
    term: 'Al-Ikhtilāṭ',
    arabic: 'الِاخْتِلَاط',
    transliteration: 'al-ʾIkhtilāṭ',
    linguisticRoot: 'خ-ل-ط — mixing, mental confusion',
    category: 'Ḥadīth',
    definition:
      'The deterioration of memory or loss of written books suffered by an otherwise trustworthy narrator late in life (due to old age, blindness, or bereavement). Narrations heard from him before his ikhtilāṭ are accepted, those heard after it are rejected, and those whose date cannot be distinguished are suspended.',
    context:
      'Well-known examples include ʿAṭāʾ ibn as-Sāʾib (whose early Kūfan students like Shuʿbah and ath-Thawrī heard before his ikhtilāṭ) and Saʿīd ibn Abī ʿArūbah.',
    aliases: ['ikhtilat', 'mukhtalit', 'ikhtilāṭ'],
    relatedTerms: ['jarh-tadil', 'mudtarib', 'ilal'],
    source: 'al-Kawākib an-Nayyirāt fī Maʿrifat man Ikhtalaṭa min ar-Ruwāt ath-Thiqāt, Ibn al-Kayyāl (d. 929H)',
  },
];
