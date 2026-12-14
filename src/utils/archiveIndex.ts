import { MOCK_DATA, ContentItem, ContentType } from '../data';
import { DAILY_ATHAR_LIST, DailyAthar } from '../data/dailyAthar';
import { GLOSSARY_PART_1 } from '../data/glossaryPart1';
import { GLOSSARY_PART_2 } from '../data/glossaryPart2';
import { GlossaryTerm } from '../types/glossary';

export type ScholarEra =
  | 'Companions (Ṣaḥābah)'
  | 'Successors (Tābiʿīn)'
  | 'Early Imāms (2nd–3rd c. H)'
  | 'Classical Scholars (4th–9th c. H)'
  | 'Contemporary Scholars (14th–15th c. H)';

export const SCHOLAR_ERAS: ScholarEra[] = [
  'Companions (Ṣaḥābah)',
  'Successors (Tābiʿīn)',
  'Early Imāms (2nd–3rd c. H)',
  'Classical Scholars (4th–9th c. H)',
  'Contemporary Scholars (14th–15th c. H)',
];

export interface ScholarDefinition {
  slug: string;
  name: string;
  arabicName: string;
  deathYear: number;
  deathLabel: string;
  era: ScholarEra;
  epithet: string;
  city: string;
  /** Concise 2–3 sentence historical introduction */
  overview: string;
  matchTokens: string[];
}

export interface IndexedScholar extends ScholarDefinition {
  publications: ContentItem[];
  athar: DailyAthar[];
  glossaryTerms: GlossaryTerm[];
  authoredBooks: ClassicalBookDefinition[];
  totalEntries: number;
}

export type SourceDiscipline =
  | 'Ḥadīth & Sunan'
  | 'ʿAqīdah & Sunnah'
  | 'Zuhd & Heart-Softeners'
  | 'Biographies & History'
  | 'Uṣūl, Fiqh & Ḥadīth Sciences';

export const SOURCE_DISCIPLINES: SourceDiscipline[] = [
  'Ḥadīth & Sunan',
  'ʿAqīdah & Sunnah',
  'Zuhd & Heart-Softeners',
  'Biographies & History',
  'Uṣūl, Fiqh & Ḥadīth Sciences',
];

export interface ClassicalBookDefinition {
  slug: string;
  title: string;
  arabicTitle: string;
  author: string;
  authorSlug?: string;
  authorDeath: string;
  discipline: SourceDiscipline;
  /** Concise 2–3 sentence historical overview of the work */
  description: string;
  matchTokens: string[];
}

export interface IndexedClassicalBook extends ClassicalBookDefinition {
  /** Direct archive items translated or excerpted from this work */
  publications: ContentItem[];
  /** Additional archive articles/PDFs that substantively reference this work in their text or endnotes */
  mentionedInPublications: ContentItem[];
  athar: DailyAthar[];
  glossaryTerms: GlossaryTerm[];
  totalEntries: number;
}

const ALL_GLOSSARY_TERMS: GlossaryTerm[] = [...GLOSSARY_PART_1, ...GLOSSARY_PART_2];

export function formatContentTypeLabel(type: ContentType): string {
  switch (type) {
    case 'pdf':
      return 'PDF';
    case 'short treatise':
      return 'Treatise';
    case 'article':
      return 'Article';
    case 'quote':
      return 'Quote';
    case 'poem':
      return 'Poem';
    case 'video':
      return 'Video';
    case 'audio':
      return 'Audio';
    default:
      return type;
  }
}

export function normalizeLookupText(raw: string | undefined | null): string {
  if (!raw) return '';
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u02BF\u02BE\u02BC\u02BB\u2018\u2019'`ʾʿ]/g, '')
    .replace(/[\u0111\u0110]/g, 'd')
    .replace(/[\u0142\u0141]/g, 'l')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function matchesAnyToken(haystackNorm: string, tokens: string[]): boolean {
  if (!haystackNorm) return false;
  for (const token of tokens) {
    const t = normalizeLookupText(token);
    if (!t) continue;
    const escaped = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|\\s)${escaped}(\\s|$)`);
    if (regex.test(haystackNorm)) return true;
  }
  return false;
}

/**
 * Extracts searchable plain text for a ContentItem including structured article headings & endnotes.
 */
function buildStructuredReferenceText(item: ContentItem): string {
  if (!item.structuredArticle) return '';
  const parts: string[] = [
    item.structuredArticle.title,
    ...item.structuredArticle.introParagraphs,
    ...item.structuredArticle.conclusionParagraphs,
  ];
  for (const note of item.structuredArticle.endnotes ?? []) {
    parts.push(note.text);
  }
  for (const sec of item.structuredArticle.sections ?? []) {
    parts.push(sec.title);
  }
  for (const ch of item.structuredArticle.chapters ?? []) {
    parts.push(ch.title);
    for (const sub of ch.subchapters) {
      parts.push(sub.title);
    }
  }
  return normalizeLookupText(parts.join(' '));
}

export const SCHOLAR_CATALOG: ScholarDefinition[] = [
  // Companions (Ṣaḥābah)
  {
    slug: 'muadh-ibn-jabal',
    name: 'Muʿādh ibn Jabal',
    arabicName: 'معاذ بن جبل',
    deathYear: 18,
    deathLabel: 'd. 18H',
    era: 'Companions (Ṣaḥābah)',
    epithet: 'Leading Jurist of the Companions',
    city: 'Madīnah / ash-Shām',
    overview:
      'A senior Companion of the Anṣār sent by the Prophet ﷺ to Yemen as a teacher and judge, praised in authentic narrations as the most knowledgeable of the Ummah regarding the lawful and unlawful. He later settled in ash-Shām teaching the Qurʾān and jurisprudence until passing away during the plague of ʿAmwās.',
    matchTokens: ['muadh ibn jabal', 'muadh b jabal'],
  },
  {
    slug: 'ubayy-ibn-kab',
    name: 'Ubayy ibn Kaʿb',
    arabicName: 'أبيّ بن كعب',
    deathYear: 30,
    deathLabel: 'd. ~30H',
    era: 'Companions (Ṣaḥābah)',
    epithet: 'Master of Qurʾānic Recitation among the Companions',
    city: 'Madīnah',
    overview:
      'A prominent Companion of the Anṣār and one of the scribes of revelation in Madīnah, honored as the foremost master of Qurʾānic recitation among the Companions. He taught recitation and Qurʾānic exegesis to leading Companions and Successors, including Ibn ʿAbbās and Abū al-ʿĀliyah.',
    matchTokens: ['ubayy ibn kab', 'ubayy b kab'],
  },
  {
    slug: 'abdullah-ibn-masud',
    name: 'ʿAbdullāh ibn Masʿūd',
    arabicName: 'عبد الله بن مسعود',
    deathYear: 32,
    deathLabel: 'd. 32H',
    era: 'Companions (Ṣaḥābah)',
    epithet: 'Senior Companion & Jurist of Kūfah',
    city: 'Makkah / Kūfah',
    overview:
      'Among the earliest Companions to embrace Islām and one of four individuals from whom the Prophet ﷺ instructed the Muslims to take the Qurʾān. Dispatched by ʿUmar ibn al-Khaṭṭāb to Kūfah as its teacher and jurist, his students formed the foundation of early Kūfan jurisprudence and narration.',
    matchTokens: ['abdullah ibn masud', 'abdullah b masud', 'ibn masud'],
  },
  {
    slug: 'ali-ibn-abi-talib',
    name: 'ʿAlī ibn Abī Ṭālib',
    arabicName: 'علي بن أبي طالب',
    deathYear: 40,
    deathLabel: 'd. 40H',
    era: 'Companions (Ṣaḥābah)',
    epithet: 'Fourth Rightly Guided Caliph',
    city: 'Madīnah / Kūfah',
    overview:
      'Cousin and son-in-law of the Messenger of Allāh ﷺ, early believer, and the fourth Rightly Guided Caliph. Renowned among the Companions for judicial acuity, eloquence, and steadfast devotion to the Qurʾān and Sunnah, he relocated the seat of governance to Kūfah during his caliphate.',
    matchTokens: ['ali ibn abi talib', 'ali b abi talib'],
  },
  {
    slug: 'abdullah-ibn-abbas',
    name: 'ʿAbdullāh ibn ʿAbbās',
    arabicName: 'عبد الله بن عباس',
    deathYear: 68,
    deathLabel: 'd. 68H',
    era: 'Companions (Ṣaḥābah)',
    epithet: 'Interpreter of the Qurʾān & Scholar of the Ummah',
    city: 'Makkah / aṭ-Ṭāʾif',
    overview:
      'Cousin of the Prophet ﷺ for whom he supplicated for deep understanding of the religion and knowledge of Qurʾānic interpretation. Celebrated as the Ḥabr al-Ummah (Scholar of the Nation), he trained the premier Makkī school of tafsīr, including Mujāhid, Saʿīd ibn Jubayr, and ʿIkrimah.',
    matchTokens: ['ibn abbas', 'abdullah ibn abbas'],
  },
  {
    slug: 'anas-ibn-malik',
    name: 'Anas ibn Mālik',
    arabicName: 'أنس بن مالك',
    deathYear: 93,
    deathLabel: 'd. 93H',
    era: 'Companions (Ṣaḥābah)',
    epithet: 'Servant & Companion of the Messenger of Allāh ﷺ',
    city: 'Madīnah / Baṣrah',
    overview:
      'A Companion of the Anṣār who served the Messenger of Allāh ﷺ faithfully for ten years in Madīnah and became one of the most prolific transmitters of Prophetic ḥadīth. Settling later in Baṣrah, his long life made him a vital living link between the Prophetic era and the Successors of Iraq.',
    matchTokens: ['anas ibn malik', 'anas b malik'],
  },

  // Successors (Tābiʿīn)
  {
    slug: 'umar-ibn-abd-al-aziz',
    name: 'ʿUmar ibn ʿAbd al-ʿAzīz',
    arabicName: 'عمر بن عبد العزيز',
    deathYear: 101,
    deathLabel: 'd. 101H',
    era: 'Successors (Tābiʿīn)',
    epithet: 'Rightly Guided Umayyad Caliph & Jurist',
    city: 'Madīnah / Damascus',
    overview:
      'Umayyad caliph, jurist of Madīnah, and great-grandson of ʿUmar ibn al-Khaṭṭāb through his mother, revered across Sunni scholarship for restoring just, Sunnah-grounded rule. He famously commissioned the earliest official compilation of Prophetic ḥadīth out of concern that knowledge would be lost with the passing of the scholars.',
    matchTokens: ['umar ibn abd al aziz', 'umar ibn abdil aziz'],
  },
  {
    slug: 'mansur-ibn-zadhan',
    name: 'Manṣūr ibn Zādhān',
    arabicName: 'منصور بن زاذان',
    deathYear: 131,
    deathLabel: 'd. 131H',
    era: 'Successors (Tābiʿīn)',
    epithet: 'Devout Worshipper & Ḥadīth Narrator',
    city: 'Wāsiṭ',
    overview:
      'A devout Successor (Tābiʿī) of Wāsiṭ celebrated for intense night worship, scrupulous piety, and reliable ḥadīth transmission from Anas ibn Mālik and al-Ḥasan al-Baṣrī. His narrations are preserved across the Six Canonical Collections, and early biographers praised his constant devotion and guarded speech.',
    matchTokens: ['mansur ibn zadhan', 'mansur b zadhan'],
  },

  // Early Imāms (2nd–3rd c. H)
  {
    slug: 'ibrahim-ibn-adham',
    name: 'Ibrāhīm ibn Adham',
    arabicName: 'إبراهيم بن أدهم',
    deathYear: 162,
    deathLabel: 'd. 162H',
    era: 'Early Imāms (2nd–3rd c. H)',
    epithet: 'Renowned Ascetic & Frontier Worshipper',
    city: 'Balkh / ash-Shām',
    overview:
      'Originating from Balkh in Khurāsān before settling along the frontiers of ash-Shām, he was celebrated across early sources for asceticism (zuhd), living solely from lawful manual labor, and frontier defense. His counsels on sincerity, humility, and detachment are widely preserved in Ḥilyat al-Awliyāʾ and Siyar Aʿlām an-Nubalāʾ.',
    matchTokens: ['ibrahim ibn adham'],
  },
  {
    slug: 'imam-malik-ibn-anas',
    name: 'Imām Mālik ibn Anas',
    arabicName: 'الإمام مالك بن أنس',
    deathYear: 179,
    deathLabel: 'd. 179H',
    era: 'Early Imāms (2nd–3rd c. H)',
    epithet: 'Imām of Dār al-Hijrah',
    city: 'Madīnah',
    overview:
      'The Imām of Dār al-Hijrah (Madīnah), eponymous founder of the Mālikī school of jurisprudence, and compiler of al-Muwaṭṭaʾ. Revered for his exacting scrutiny of ḥadīth narrators and deep veneration of the Prophetic Sunnah, he taught generations of leading scholars including Imām ash-Shāfiʿī and Ibn al-Mubārak.',
    matchTokens: ['malik ibn anas', 'imam malik'],
  },
  {
    slug: 'abdullah-ibn-al-mubarak',
    name: 'ʿAbdullāh ibn al-Mubārak',
    arabicName: 'عبد الله بن المبارك',
    deathYear: 181,
    deathLabel: 'd. 181H',
    era: 'Early Imāms (2nd–3rd c. H)',
    epithet: 'Imām of the Mujāhidīn & Ḥadīth Masters',
    city: 'Marw',
    overview:
      'Polymath Imām of Marw who united mastery of ḥadīth, jurisprudence, asceticism, generosity, and frontier service (ribāṭ). Author of one of the earliest surviving works titled Kitāb az-Zuhd wa-r-Raqāʾiq, he was praised by contemporaries as uniting every scholarly and moral virtue.',
    matchTokens: ['abdullah ibn al mubarak', 'ibn al mubarak'],
  },
  {
    slug: 'waki-ibn-al-jarrah',
    name: 'Wakīʿ ibn al-Jarrāḥ',
    arabicName: 'وكيع بن الجراح',
    deathYear: 197,
    deathLabel: 'd. 197H',
    era: 'Early Imāms (2nd–3rd c. H)',
    epithet: 'Ḥāfiẓ of Kūfah & Author of Kitāb az-Zuhd',
    city: 'Kūfah',
    overview:
      'Towering ḥadīth master (ḥāfiẓ) of Kūfah, foremost teacher of Imām ash-Shāfiʿī and Imām Aḥmad ibn Ḥanbal, and compiler of an early Kitāb az-Zuhd. Celebrated for his extraordinary memory, constant fasting, and devotion, he succeeded Sufyān ath-Thawrī in leading Kūfan ḥadīth scholarship.',
    matchTokens: ['waki ibn al jarrah', 'waki b al jarrah'],
  },
  {
    slug: 'sufyan-ibn-uyaynah',
    name: 'Sufyān ibn ʿUyaynah',
    arabicName: 'سفيان بن عيينة',
    deathYear: 198,
    deathLabel: 'd. 198H',
    era: 'Early Imāms (2nd–3rd c. H)',
    epithet: 'Shaykh al-Islām & Imām of Makkah',
    city: 'Makkah',
    overview:
      'Shaykh al-Islām and premier Imām of Makkah in his era, transmitting from over eighty Successors including az-Zuhrī and ʿAmr ibn Dīnār. Imām ash-Shāfiʿī praised his mastery of ḥadīth and tafsīr, remarking that alongside Imām Mālik, the knowledge of the Ḥijāz rested upon him.',
    matchTokens: ['sufyan ibn uyaynah', 'sufyan b uyaynah', 'ibn uyaynah'],
  },
  {
    slug: 'abu-dawud-at-tayalisi',
    name: 'Abū Dāwūd aṭ-Ṭayālisī',
    arabicName: 'أبو داود الطيالسي',
    deathYear: 204,
    deathLabel: 'd. 204H',
    era: 'Early Imāms (2nd–3rd c. H)',
    epithet: 'Ḥāfiẓ of Baṣrah & Author of the Musnad',
    city: 'Baṣrah',
    overview:
      'Major ḥadīth master of Baṣrah and leading student of Shuʿbah ibn al-Ḥajjāj, famed for his prodigious memory and extensive travels in gathering narrations. The Musnad preserved through his transmission stands among the earliest extant Companion-arranged ḥadīth collections.',
    matchTokens: ['abu dawud al tayalisi', 'abu dawud at tayalisi', 'tayalisi'],
  },
  {
    slug: 'abd-ar-razzaq-as-sanani',
    name: 'ʿAbd ar-Razzāq aṣ-Ṣanʿānī',
    arabicName: 'عبد الرزاق الصنعاني',
    deathYear: 211,
    deathLabel: 'd. 211H',
    era: 'Early Imāms (2nd–3rd c. H)',
    epithet: 'Ḥāfiẓ of Yemen & Author of al-Muṣannaf',
    city: 'Ṣanʿāʾ, Yemen',
    overview:
      'Premier ḥadīth scholar of Yemen who drew travelers from across the Muslim world, including Imām Aḥmad ibn Ḥanbal, Yaḥyā ibn Maʿīn, and Isḥāq ibn Rāhawayh. His monumental Muṣannaf preserves a vital early treasury of Prophetic narrations alongside legal rulings of the Companions and Successors.',
    matchTokens: ['abd al razzaq', 'abd ar razzaq'],
  },
  {
    slug: 'yahya-ibn-main',
    name: 'Yaḥyā ibn Maʿīn',
    arabicName: 'يحيى بن معين',
    deathYear: 233,
    deathLabel: 'd. 233H',
    era: 'Early Imāms (2nd–3rd c. H)',
    epithet: 'Imām of al-Jarḥ wa-t-Taʿdīl',
    city: 'Baghdād',
    overview:
      'Baghdādī Imām of narrator criticism (al-Jarḥ wa-t-Taʿdīl) and lifelong companion of Imām Aḥmad ibn Ḥanbal in collecting and scrutinizing ḥadīth. Devoting his entire inheritance to gathering manuscripts and verifying chains of narration, he served as a primary authority for Imāms al-Bukhārī, Muslim, and Abū Dāwūd.',
    matchTokens: ['yahya ibn main'],
  },
  {
    slug: 'imam-ahmad-ibn-hanbal',
    name: 'Imām Aḥmad ibn Ḥanbal',
    arabicName: 'الإمام أحمد بن حنبل',
    deathYear: 241,
    deathLabel: 'd. 241H',
    era: 'Early Imāms (2nd–3rd c. H)',
    epithet: 'Imām of Ahl as-Sunnah',
    city: 'Baghdād',
    overview:
      'Imām of Ahl as-Sunnah, compiler of the encyclopedic Musnad and Kitāb az-Zuhd, and eponym of the Ḥanbalī school of jurisprudence. Remembered especially for his unwavering steadfastness during the Inquisition (al-Miḥnah) in defense of the uncreated Qurʾān, he shaped Sunni creed and ḥadīth methodology for centuries.',
    matchTokens: ['ahmad ibn hanbal', 'imam ahmad'],
  },
  {
    slug: 'imam-al-bukhari',
    name: 'Imām al-Bukhārī',
    arabicName: 'الإمام البخاري',
    deathYear: 256,
    deathLabel: 'd. 256H',
    era: 'Early Imāms (2nd–3rd c. H)',
    epithet: 'Commander of the Faithful in Ḥadīth',
    city: 'Bukhārā',
    overview:
      'Commander of the Faithful in Ḥadīth (Amīr al-Muʾminīn fī al-Ḥadīth) from Bukhārā and compiler of al-Jāmiʿ aṣ-Ṣaḥīḥ, universally recognized as the most authentic book after the Qurʾān. He also authored foundational works in narrator biography (at-Tārīkh al-Kabīr) and creed (Khalq Afʿāl al-ʿIbād).',
    matchTokens: ['al bukhari', 'muhammad ibn ismail al bukhari'],
  },
  {
    slug: 'imam-muslim',
    name: 'Imām Muslim ibn al-Ḥajjāj',
    arabicName: 'الإمام مسلم بن الحجاج',
    deathYear: 261,
    deathLabel: 'd. 261H',
    era: 'Early Imāms (2nd–3rd c. H)',
    epithet: 'Imām of Ḥadīth & Author of aṣ-Ṣaḥīḥ',
    city: 'Naysābūr',
    overview:
      'Master ḥadīth critic of Naysābūr and senior student of Imām al-Bukhārī, celebrated for compiling Ṣaḥīḥ Muslim. His collection is prized for gathering variant chains and wordings of each tradition together, prefaced by an indispensable introduction on isnād criticism.',
    matchTokens: ['muslim ibn al hajjaj', 'imam muslim'],
  },
  {
    slug: 'abu-hatim-ar-razi',
    name: 'Abū Ḥātim ar-Rāzī',
    arabicName: 'أبو حاتم الرازي',
    deathYear: 277,
    deathLabel: 'd. 277H',
    era: 'Early Imāms (2nd–3rd c. H)',
    epithet: 'Imām of al-Jarḥ wa-t-Taʿdīl',
    city: 'Rayy',
    overview:
      'One of the foremost ḥadīth critics of Rayy alongside his kinsman Abū Zurʿah, renowned for rigorous scrutiny of narrators and subtle textual defects (ʿilal). His critical verdicts were preserved by his son Ibn Abī Ḥātim in al-Jarḥ wa-t-Taʿdīl and Kitāb al-ʿIlal.',
    matchTokens: ['abu hatim ar razi', 'abu hatim muhammad ibn idris'],
  },
  {
    slug: 'ibn-abi-ad-dunya',
    name: 'Ibn Abī ad-Dunyā',
    arabicName: 'ابن أبي الدنيا',
    deathYear: 281,
    deathLabel: 'd. 281H',
    era: 'Early Imāms (2nd–3rd c. H)',
    epithet: 'Ḥāfiẓ & Master Author of Heart-Softeners',
    city: 'Baghdād',
    overview:
      'Prolific Baghdādī ḥadīth scholar and tutor to Abbasid princes who composed over a hundred thematic treatises on piety, repentance, death, and moral refinement. His short compilations preserve countless early narrations and counsels of the Salaf with full chains of transmission.',
    matchTokens: ['ibn abi ad dunya', 'ibn abi al dunya', 'man asha bada al mawt'],
  },
  {
    slug: 'abdullah-ibn-ahmad',
    name: 'ʿAbdullāh ibn Aḥmad ibn Ḥanbal',
    arabicName: 'عبد الله بن أحمد بن حنبل',
    deathYear: 290,
    deathLabel: 'd. 290H',
    era: 'Early Imāms (2nd–3rd c. H)',
    epithet: 'Ḥāfiẓ & Author of Kitāb as-Sunnah',
    city: 'Baghdād',
    overview:
      'Accomplished ḥadīth master (ḥāfiẓ) of Baghdād and principal transmitter of his father Imām Aḥmad’s Musnad, Kitāb az-Zuhd, and legal responsa (Masāʾil). He compiled Kitāb as-Sunnah, one of the most important early collections of transmitted creedal statements of the Salaf.',
    matchTokens: ['abdullah ibn ahmad', 'abdullah b ahmad'],
  },

  // Classical Scholars (4th–9th c. H)
  {
    slug: 'imam-at-tabari',
    name: 'Imām Muḥammad ibn Jarīr aṭ-Ṭabarī',
    arabicName: 'الإمام محمد بن جرير الطبري',
    deathYear: 310,
    deathLabel: 'd. 310H',
    era: 'Classical Scholars (4th–9th c. H)',
    epithet: 'Imām of Tafsīr, History & Creed',
    city: 'Baghdād',
    overview:
      'Monumental Baghdādī polymath who authored Jāmiʿ al-Bayān, the foundational encyclopedic tafsīr of the Qurʾān, alongside his universal chronicle Tārīkh ar-Rusul wa-l-Mulūk. In creed, he penned Ṣarīḥ as-Sunnah to clarify the settled doctrine of Ahl as-Sunnah against theological innovations of his era.',
    matchTokens: ['at tabari', 'al tabari', 'sarih as sunnah'],
  },
  {
    slug: 'ibn-abi-dawud',
    name: 'Abū Bakr ibn Abī Dāwūd',
    arabicName: 'أبو بكر بن أبي داود',
    deathYear: 316,
    deathLabel: 'd. 316H',
    era: 'Classical Scholars (4th–9th c. H)',
    epithet: 'Ḥāfiẓ of Baghdād & Author of al-Ḥāʾiyyah',
    city: 'Baghdād',
    overview:
      'Distinguished ḥadīth scholar of Baghdād and son of the compiler of Sunan Abī Dāwūd, noted for his work on Qurʾānic codices (Kitāb al-Maṣāḥif). He composed the celebrated creedal poem al-Ḥāʾiyyah fī as-Sunnah, widely memorized and commented upon across Sunni scholarship.',
    matchTokens: ['ibn abi dawud'],
  },
  {
    slug: 'imam-al-barbahari',
    name: 'Imām al-Barbahārī',
    arabicName: 'الإمام البربهاري',
    deathYear: 329,
    deathLabel: 'd. 329H',
    era: 'Classical Scholars (4th–9th c. H)',
    epithet: 'Shaykh of the Ḥanābilah & Author of Sharḥ as-Sunnah',
    city: 'Baghdād',
    overview:
      'Senior leader of the Ḥanbalī community in fourth-century Baghdād and direct student of Imām Aḥmad’s close companions including al-Marwadhī. He authored Sharḥ as-Sunnah, a direct primer on adhering to the transmitted Sunnah and guarding against theological innovation.',
    matchTokens: ['al barbahari', 'barbahari'],
  },
  {
    slug: 'imam-al-ajurri',
    name: 'Imām Abū Bakr al-Ājurrī',
    arabicName: 'الإمام أبو بكر الآجري',
    deathYear: 360,
    deathLabel: 'd. 360H',
    era: 'Classical Scholars (4th–9th c. H)',
    epithet: 'Muḥaddith & Author of Kitāb ash-Sharīʿah',
    city: 'Baghdād / Makkah',
    overview:
      'Devout Baghdādī ḥadīth scholar and jurist who spent his final thirty years teaching beside the Sacred Mosque in Makkah. His magnum opus, Kitāb ash-Sharīʿah, gathers the core tenets of Sunni creed, reverence for the Companions, and early narrations with full chains of transmission.',
    matchTokens: ['al ajurri', 'ajurri'],
  },
  {
    slug: 'al-khatib-al-baghdadi',
    name: 'al-Khaṭīb al-Baghdādī',
    arabicName: 'الخطيب البغدادي',
    deathYear: 463,
    deathLabel: 'd. 463H',
    era: 'Classical Scholars (4th–9th c. H)',
    epithet: 'Ḥāfiẓ of the East & Historian of Baghdād',
    city: 'Baghdād',
    overview:
      'Premier ḥadīth master of the Islamic East in the fifth century and author of the vast biographical chronicle Tārīkh Baghdād. He authored foundational manuals in every branch of the ḥadīth sciences—including al-Kifāyah and al-Jāmiʿ li-Akhlāq ar-Rāwī—upon which all later scholars relied.',
    matchTokens: ['al khatib al baghdadi', 'khatib al baghdadi'],
  },
  {
    slug: 'ibn-tahir-al-maqdisi',
    name: 'Ibn Ṭāhir al-Maqdisī',
    arabicName: 'ابن طاهر المقدسي',
    deathYear: 507,
    deathLabel: 'd. 507H',
    era: 'Classical Scholars (4th–9th c. H)',
    epithet: 'Ḥāfiẓ & Author of al-Ḥujjah ʿalā Tārik al-Maḥajjah',
    city: 'Jerusalem / Hamadhān',
    overview:
      'Wide-traveling ḥadīth master born in Jerusalem who studied extensively across Egypt, Iraq, Syria, and Khurāsān before settling in Hamadhān. He authored important works on the conditions of the Six Imāms (Shurūṭ al-Aʾimmah as-Sittah) as well as the creedal treatise al-Ḥujjah ʿalā Tārik al-Maḥajjah.',
    matchTokens: ['ibn tahir al maqdisi'],
  },
  {
    slug: 'ismail-al-asbahani',
    name: 'Ismāʿīl al-Aṣbahānī (Qiwām as-Sunnah)',
    arabicName: 'إسماعيل الأصبهاني قوام السنة',
    deathYear: 535,
    deathLabel: 'd. 535H',
    era: 'Classical Scholars (4th–9th c. H)',
    epithet: 'Ḥāfiẓ & Author of Siyar as-Salaf aṣ-Ṣāliḥīn',
    city: 'Iṣfahān',
    overview:
      'Eminent ḥadīth master, tafsīr scholar, and defender of Sunni creed in Iṣfahān known by the title Qiwām as-Sunnah. Among his celebrated works are al-Ḥujjah fī Bayān al-Maḥajjah and Siyar as-Salaf aṣ-Ṣāliḥīn, preserving biographies and counsels of the early generations.',
    matchTokens: ['ismail ibn muhammad al asbahani', 'siyar al salaf al salihin'],
  },
  {
    slug: 'ibn-taymiyyah',
    name: 'Shaykh al-Islām Ibn Taymiyyah',
    arabicName: 'شيخ الإسلام ابن تيمية',
    deathYear: 728,
    deathLabel: 'd. 728H',
    era: 'Classical Scholars (4th–9th c. H)',
    epithet: 'Mujtahid & Defender of the Creed of the Salaf',
    city: 'Damascus',
    overview:
      'Damascene jurist, theologian, and mujtahid renowned for his sweeping command of Qurʾān, ḥadīth, legal theory, and the positions of the early Salaf. His collected treatises and legal responsa in Majmūʿ al-Fatāwā remain a central reference across classical and contemporary Sunni scholarship.',
    matchTokens: ['ibn taymiyyah'],
  },
  {
    slug: 'imam-adh-dhahabi',
    name: 'Imām adh-Dhahabī',
    arabicName: 'الإمام الذهبي',
    deathYear: 748,
    deathLabel: 'd. 748H',
    era: 'Classical Scholars (4th–9th c. H)',
    epithet: 'Ḥāfiẓ & Master Biographer of Islām',
    city: 'Damascus',
    overview:
      'Master ḥadīth critic, historian, and premier biographer of Islām in eighth-century Damascus. Author of Siyar Aʿlām an-Nubalāʾ, Tārīkh al-Islām, and Mīzān al-Iʿtidāl, he is prized for his incisive verdicts on narrators and balanced historical judgment.',
    matchTokens: ['adh dhahabi', 'al dhahabi', 'dhahabi'],
  },

  // Contemporary Scholars (14th–15th c. H)
  {
    slug: 'abdullah-al-ghudayyan',
    name: 'Shaykh ʿAbdullāh al-Ghudayyān',
    arabicName: 'الشيخ عبد الله الغديان',
    deathYear: 1431,
    deathLabel: 'd. 1431H',
    era: 'Contemporary Scholars (14th–15th c. H)',
    epithet: 'Senior Jurist & Specialist in Uṣūl al-Fiqh',
    city: 'Riyadh',
    overview:
      'Senior contemporary Saudi jurist and specialist in Uṣūl al-Fiqh (Islamic legal theory) who served for decades on the Council of Senior Scholars and the Permanent Committee for Scholarly Research and Iftāʾ. Renowned for his rigorous teaching circles in Riyadh and clear legal explanations grounded in classical methodology.',
    matchTokens: ['abdullah al ghudayyan', 'al ghudayyan', 'ghudayyan'],
  },
];

export const CLASSICAL_BOOKS_CATALOG: ClassicalBookDefinition[] = [
  // Ḥadīth & Sunan
  {
    slug: 'sahih-al-bukhari',
    title: 'Ṣaḥīḥ al-Bukhārī (al-Jāmiʿ al-Musnad aṣ-Ṣaḥīḥ)',
    arabicTitle: 'الجامع المسند الصحيح المختصر',
    author: 'Imām Muḥammad ibn Ismāʿīl al-Bukhārī',
    authorSlug: 'imam-al-bukhari',
    authorDeath: 'd. 256H',
    discipline: 'Ḥadīth & Sunan',
    description:
      'Compiled over sixteen years by Imām al-Bukhārī, this topical collection of exclusively authentic Prophetic traditions is universally regarded by Sunni scholars as the most authoritative book after the Qurʾān. Its carefully worded chapter headings (tarājim) also function as a subtle legal and creedal commentary on the narrations.',
    matchTokens: ['sahih al bukhari', 'al jami al musnad al sahih'],
  },
  {
    slug: 'sahih-muslim',
    title: 'Ṣaḥīḥ Muslim (al-Musnad aṣ-Ṣaḥīḥ al-Mukhtaṣar)',
    arabicTitle: 'المسند الصحيح المختصر',
    author: 'Imām Muslim ibn al-Ḥajjāj an-Naysābūrī',
    authorSlug: 'imam-muslim',
    authorDeath: 'd. 261H',
    discipline: 'Ḥadīth & Sunan',
    description:
      'Standing alongside Ṣaḥīḥ al-Bukhārī as one of the Two Authentic Collections (aṣ-Ṣaḥīḥān), Imām Muslim’s compilation gathers all variant chains and wordings of each ḥadīth in a single place. Its celebrated Introduction (Muqaddimah) remains a cornerstone treatise on the necessity of the isnād and narrator verification.',
    matchTokens: ['sahih muslim', 'al musnad al sahih al mukhtasar'],
  },
  {
    slug: 'al-muwatta',
    title: 'al-Muwaṭṭaʾ',
    arabicTitle: 'الموطأ',
    author: 'Imām Mālik ibn Anas',
    authorSlug: 'imam-malik-ibn-anas',
    authorDeath: 'd. 179H',
    discipline: 'Ḥadīth & Sunan',
    description:
      'The earliest extant major compendium uniting Prophetic traditions, verdicts of the Companions, and the inherited legal practice of Madīnah. Compiled and refined over decades by Imām Mālik, it laid the groundwork for both ḥadīth classification and the Mālikī school of jurisprudence.',
    matchTokens: ['al muwatta', 'muwatta'],
  },
  {
    slug: 'sunan-ad-darimi',
    title: 'Sunan ad-Dārimī',
    arabicTitle: 'سنن الدارمي',
    author: 'Imām ʿAbdullāh ibn ʿAbd ar-Raḥmān ad-Dārimī',
    authorDeath: 'd. 255H',
    discipline: 'Ḥadīth & Sunan',
    description:
      'An early third-century topical ḥadīth compilation from Samarqand respected for its elevated chains of narration and careful selection. Scholars especially prize its extensive opening chapters on adhering to the Sunnah, warning against innovation, and the etiquette of seeking knowledge.',
    matchTokens: ['sunan ad darimi', 'sunan al darimi'],
  },
  {
    slug: 'musnad-ahmad',
    title: 'Musnad Imām Aḥmad',
    arabicTitle: 'مسند الإمام أحمد',
    author: 'Imām Aḥmad ibn Ḥanbal',
    authorSlug: 'imam-ahmad-ibn-hanbal',
    authorDeath: 'd. 241H',
    discipline: 'Ḥadīth & Sunan',
    description:
      'Imām Aḥmad’s monumental encyclopedic collection of nearly thirty thousand Prophetic narrations arranged according to the transmitting Companion and transmitted in final form by his son ʿAbdullāh. Selected from hundreds of thousands of reports, it serves as an indispensable reference for corroborating chains and legal evidence.',
    matchTokens: ['musnad ahmad'],
  },
  {
    slug: 'al-musannaf-abd-ar-razzaq',
    title: 'al-Muṣannaf (ʿAbd ar-Razzāq)',
    arabicTitle: 'المصنف لعبد الرزاق',
    author: 'Imām ʿAbd ar-Razzāq aṣ-Ṣanʿānī',
    authorSlug: 'abd-ar-razzaq-as-sanani',
    authorDeath: 'd. 211H',
    discipline: 'Ḥadīth & Sunan',
    description:
      'One of the earliest surviving topically arranged encyclopedias of Islamic law and narration, compiled in Yemen from masters such as Maʿmar ibn Rāshid, Ibn Jurayj, and Sufyān ath-Thawrī. It uniquely preserves Prophetic traditions side-by-side with the juristic rulings of the Companions and Successors.',
    matchTokens: ['al musannaf abd al razzaq', 'al musannaf by abd ar razzaq', 'musannaf abd al razzaq'],
  },
  {
    slug: 'al-musannaf-ibn-abi-shaybah',
    title: 'al-Muṣannaf (Ibn Abī Shaybah)',
    arabicTitle: 'المصنف لابن أبي شيبة',
    author: 'al-Ḥāfiẓ Abū Bakr ibn Abī Shaybah',
    authorDeath: 'd. 235H',
    discipline: 'Ḥadīth & Sunan',
    description:
      'A vast Kūfan repository containing tens of thousands of Prophetic traditions, Companion verdicts, and statements of the Tābiʿīn organized by legal and creedal topic. Compiled by a direct teacher of Imāms al-Bukhārī and Muslim, it is among the richest primary sources for early Islamic jurisprudence and āthār.',
    matchTokens: ['al musannaf by ibn abi shaybah', 'ibn abi shaybah'],
  },
  {
    slug: 'musnad-at-tayalisi',
    title: 'Musnad Abī Dāwūd aṭ-Ṭayālisī',
    arabicTitle: 'مسند أبي داود الطيالسي',
    author: 'Abū Dāwūd aṭ-Ṭayālisī',
    authorSlug: 'abu-dawud-at-tayalisi',
    authorDeath: 'd. 204H',
    discipline: 'Ḥadīth & Sunan',
    description:
      'Among the very earliest surviving musnad compilations arranged by Companion transmitter, preserving the Baṣran narrations of Abū Dāwūd aṭ-Ṭayālisī through his student Yūnus ibn Ḥabīb. Its early date makes it a key witness to second-century ḥadīth transmission.',
    matchTokens: ['al musnad abu dawud al tayalisi', 'musnad tayalisi'],
  },

  // ʿAqīdah & Sunnah
  {
    slug: 'khalq-afal-al-ibad',
    title: 'Khalq Afʿāl al-ʿIbād',
    arabicTitle: 'خلق أفعال العباد',
    author: 'Imām Muḥammad ibn Ismāʿīl al-Bukhārī',
    authorSlug: 'imam-al-bukhari',
    authorDeath: 'd. 256H',
    discipline: 'ʿAqīdah & Sunnah',
    description:
      'Imām al-Bukhārī’s seminal creedal treatise documenting the consensus of the Salaf that the Qurʾān is the uncreated Speech of Allāh while human deeds are created by Him. Rich in narrated reports from early Imāms, it also preserves crucial historical refutations of the Jahmiyyah.',
    matchTokens: ['khalq afal al ibad'],
  },
  {
    slug: 'sharh-usul-itiqad-al-lalakai',
    title: 'Sharḥ Uṣūl Iʿtiqād Ahl as-Sunnah wa-l-Jamāʿah',
    arabicTitle: 'شرح أصول اعتقاد أهل السنة والجماعة',
    author: 'Imām Abū al-Qāsim al-Lālakāʾī',
    authorSlug: 'imam-al-lalakai',
    authorDeath: 'd. 418H',
    discipline: 'ʿAqīdah & Sunnah',
    description:
      'An encyclopedic fifth-century compilation preserving over two thousand transmitted creedal statements of the Companions, Successors, and early Imāms with full chains of narration. Covering the Divine Attributes, the Qurʾān, Īmān, and Qadar, it is one of the most cited reference works on the creed of the Salaf.',
    matchTokens: ['sharh usul itiqad'],
  },
  {
    slug: 'al-ibanah-al-kubra',
    title: 'al-Ibānah al-Kubrā',
    arabicTitle: 'الإبانة الكبرى',
    author: 'Ibn Baṭṭah al-ʿUkbarī',
    authorSlug: 'ibn-battah-al-ukbari',
    authorDeath: 'd. 387H',
    discipline: 'ʿAqīdah & Sunnah',
    description:
      'Ibn Baṭṭah’s comprehensive multi-volume work on clinging to the Sunnah and Jamāʿah, warning against theological innovation, and documenting the creed of the early generations through narrated chains. Its opening volumes on īmān, qadar, and the danger of schism are widely quoted across classical creedal literature.',
    matchTokens: ['al ibarah', 'al ibana', 'al ibaanah', 'al ibanah al kubra'],
  },
  {
    slug: 'kitab-ash-shariah',
    title: 'Kitāb ash-Sharīʿah',
    arabicTitle: 'كتاب الشريعة',
    author: 'Imām Abū Bakr al-Ājurrī',
    authorSlug: 'imam-al-ajurri',
    authorDeath: 'd. 360H',
    discipline: 'ʿAqīdah & Sunnah',
    description:
      'A sweeping fourth-century compendium of Sunni creed authored by Imām al-Ājurrī in Makkah, combining Qurʾānic proofs, Prophetic narrations, and statements of the Salaf with complete isnāds. It covers faith, the Qurʾān, the Beatific Vision, virtues of the Companions, and even preserves early creedal poetry such as al-Ḥāʾiyyah.',
    matchTokens: ['kitab ash shariah', 'ash shariah', 'al shariah'],
  },
  {
    slug: 'kitab-as-sunnah-abdullah',
    title: 'Kitāb as-Sunnah (ʿAbdullāh ibn Aḥmad)',
    arabicTitle: 'كتاب السنة لعبد الله بن أحمد',
    author: 'ʿAbdullāh ibn Aḥmad ibn Ḥanbal',
    authorSlug: 'abdullah-ibn-ahmad',
    authorDeath: 'd. 290H',
    discipline: 'ʿAqīdah & Sunnah',
    description:
      'A primary third-century repository of transmitted creedal reports gathered by the son of Imām Aḥmad ibn Ḥanbal from his father and senior Baghdādī scholars. It documents the early Sunni stance on the Qurʾān, Divine Attributes, Qadar, and the virtues of the Companions against early sectarian claims.',
    matchTokens: ['kitab as sunnah by abdullah', 'kitab as sunnah abdullah', 'al sunnah abdullah b ahmad'],
  },
  {
    slug: 'sharh-as-sunnah-al-barbahari',
    title: 'Sharḥ as-Sunnah (al-Barbahārī)',
    arabicTitle: 'شرح السنة للبربهاري',
    author: 'Imām al-Barbahārī',
    authorSlug: 'imam-al-barbahari',
    authorDeath: 'd. 329H',
    discipline: 'ʿAqīdah & Sunnah',
    description:
      'A direct, aphoristic statement of classical Sunni creed and methodology authored in fourth-century Baghdād by Imām al-Barbahārī. Written in short declarative points, it outlines adherence to the first generations, loyalty to the Jamāʿah, and vigilance against theological innovation.',
    matchTokens: ['sharh as sunnah'],
  },
  {
    slug: 'sarih-as-sunnah',
    title: 'Ṣarīḥ as-Sunnah',
    arabicTitle: 'صريح السنة',
    author: 'Imām Muḥammad ibn Jarīr aṭ-Ṭabarī',
    authorSlug: 'imam-at-tabari',
    authorDeath: 'd. 310H',
    discipline: 'ʿAqīdah & Sunnah',
    description:
      'Imām aṭ-Ṭabarī’s concise creedal epistle setting forth the clear, settled positions of Ahl as-Sunnah on the most disputed theological questions of his era. It addresses the uncreated Qurʾān, the believers’ Vision of Allāh in the Hereafter, the definition of Īmān, and the rightful ranking of the Caliphs.',
    matchTokens: ['sarih as sunnah'],
  },
  {
    slug: 'majmu-al-fatawa',
    title: 'Majmūʿ al-Fatāwā',
    arabicTitle: 'مجموع الفتاوى',
    author: 'Shaykh al-Islām Ibn Taymiyyah',
    authorSlug: 'ibn-taymiyyah',
    authorDeath: 'd. 728H',
    discipline: 'ʿAqīdah & Sunnah',
    description:
      'The thirty-seven-volume collected treatises, creedal expositions, Qurʾānic commentaries, and legal responsa of Shaykh al-Islām Ibn Taymiyyah. Spanning creed, spiritual refinement, legal theory, and jurisprudence, it brings together his lifelong synthesis of textual evidence and the understanding of the Salaf.',
    matchTokens: ['majmu al fatawa'],
  },

  // Zuhd & Heart-Softeners
  {
    slug: 'kitab-az-zuhd-ahmad',
    title: 'Kitāb az-Zuhd (Imām Aḥmad)',
    arabicTitle: 'كتاب الزهد للإمام أحمد',
    author: 'Imām Aḥmad ibn Ḥanbal',
    authorSlug: 'imam-ahmad-ibn-hanbal',
    authorDeath: 'd. 241H',
    discipline: 'Zuhd & Heart-Softeners',
    description:
      'One of the greatest classical treasuries of heart-softening narrations, gathering reports on detachment, humility, and devotion from the Prophets, Companions, and Successors. Expanded with additional transmissions by his son ʿAbdullāh, it remains a foundational source for early Islamic spiritual counsels.',
    matchTokens: ['kitab az zuhd by imam ahmad', 'kitab az zuhd al imam ahmad', 'al zuhd ahmad', 'kitab az zuhd imam ahmad'],
  },
  {
    slug: 'kitab-az-zuhd-waki',
    title: 'Kitāb az-Zuhd (Wakīʿ ibn al-Jarrāḥ)',
    arabicTitle: 'كتاب الزهد لوكيع بن الجراح',
    author: 'Wakīʿ ibn al-Jarrāḥ',
    authorSlug: 'waki-ibn-al-jarrah',
    authorDeath: 'd. 197H',
    discipline: 'Zuhd & Heart-Softeners',
    description:
      'An early second-century Kūfan collection of concise, piercing counsels on guarding the tongue, fearing Allāh, cultivating righteous habits, and preparing for the Hereafter. Compiled by the teacher of Imām Aḥmad and Imām ash-Shāfiʿī, it reflects the unadorned piety of the earliest generations.',
    matchTokens: ['al zuhd waki', 'kitab az zuhd waki'],
  },
  {
    slug: 'shuab-al-iman',
    title: 'Shuʿab al-Īmān',
    arabicTitle: 'شعب الإيمان',
    author: 'Imām Abū Bakr al-Bayhaqī',
    authorSlug: 'imam-al-bayhaqi',
    authorDeath: 'd. 458H',
    discipline: 'Zuhd & Heart-Softeners',
    description:
      'Imām al-Bayhaqī’s comprehensive encyclopedic exposition of the seventy-seven branches of faith mentioned in the Prophetic tradition. Organizing thousands of ḥadīth and statements of the Salaf, it bridges sound creed, inward acts of the heart, and upright prophetic conduct.',
    matchTokens: ['shuab al iman'],
  },
  {
    slug: 'madarij-as-salikin',
    title: 'Madārij as-Sālikīn',
    arabicTitle: 'مدارج السالكين',
    author: 'Imām Ibn al-Qayyim',
    authorSlug: 'ibn-al-qayyim',
    authorDeath: 'd. 751H',
    discipline: 'Zuhd & Heart-Softeners',
    description:
      'Imām Ibn al-Qayyim’s masterwork on the stations of the heart between “You alone we worship” and “You alone we ask for help,” structured as a critical commentary on al-Harawī’s Manāzil as-Sāʾirīn. It carefully weighs spiritual terminology and practices against the balance of the Qurʾān, Sunnah, and way of the Salaf.',
    matchTokens: ['madarij as salikin'],
  },
  {
    slug: 'jami-al-ulum-wal-hikam',
    title: 'Jāmiʿ al-ʿUlūm wa-l-Ḥikam',
    arabicTitle: 'جامع العلوم والحكم',
    author: 'al-Ḥāfiẓ Ibn Rajab al-Ḥanbalī',
    authorSlug: 'ibn-rajab-al-hanbali',
    authorDeath: 'd. 795H',
    discipline: 'Zuhd & Heart-Softeners',
    description:
      'Ibn Rajab al-Ḥanbalī’s celebrated commentary expanding Imām an-Nawawī’s Forty Ḥadīth to fifty foundational Prophetic traditions. Blending mastery of ḥadīth verification, jurisprudence, and spiritual refinement, it is widely considered among the finest commentaries ever written on Prophetic wisdom.',
    matchTokens: ['jami al ulum wa l hikam', 'jami al ulum wal hikam'],
  },

  // Biographies & History
  {
    slug: 'hilyat-al-awliya',
    title: 'Ḥilyat al-Awliyāʾ wa-Ṭabaqāt al-Aṣfiyāʾ',
    arabicTitle: 'حلية الأولياء وطبقات الأصفياء',
    author: 'Abū Nuʿaym al-Aṣbahānī',
    authorSlug: 'abu-nuaym-al-asbahani',
    authorDeath: 'd. 430H',
    discipline: 'Biographies & History',
    description:
      'Abū Nuʿaym’s ten-volume biographical treasury profiling hundreds of Companions, Successors, and devout classical scholars along with their transmitted counsels and narrations. Though scholars evaluate its individual isnāds critically, it preserves an irreplaceable record of early Islamic wisdom and piety.',
    matchTokens: ['hilyat al awliya'],
  },
  {
    slug: 'siyar-alam-an-nubala',
    title: 'Siyar Aʿlām an-Nubalāʾ',
    arabicTitle: 'سير أعلام النبلاء',
    author: 'Imām adh-Dhahabī',
    authorSlug: 'imam-adh-dhahabi',
    authorDeath: 'd. 748H',
    discipline: 'Biographies & History',
    description:
      'Imām adh-Dhahabī’s towering biographical encyclopedia chronicling Islamic scholars, jurists, ḥadīth masters, and historical figures across seven centuries. Arranged generation by generation (ṭabaqāt), it is treasured for its crisp biographical portraits and adh-Dhahabī’s balanced critical commentary.',
    matchTokens: ['siyar alam an nubala', 'siyar alam al nubala'],
  },
  {
    slug: 'siyar-as-salaf-as-salihin',
    title: 'Siyar as-Salaf aṣ-Ṣāliḥīn',
    arabicTitle: 'سير السلف الصالحين',
    author: 'Ismāʿīl al-Aṣbahānī (Qiwām as-Sunnah)',
    authorSlug: 'ismail-al-asbahani',
    authorDeath: 'd. 535H',
    discipline: 'Biographies & History',
    description:
      'A biographical anthology compiled by Qiwām as-Sunnah al-Aṣbahānī profiling the devotion, integrity, and memorable counsels of the Companions, Successors, and early Imāms. Designed for spiritual edification as well as historical preservation, it draws heavily on earlier narrated collections.',
    matchTokens: ['siyar al salaf al salihin', 'siyar as salaf'],
  },
  {
    slug: 'tarikh-baghdad',
    title: 'Tārīkh Baghdād',
    arabicTitle: 'تاريخ بغداد',
    author: 'al-Khaṭīb al-Baghdādī',
    authorSlug: 'al-khatib-al-baghdadi',
    authorDeath: 'd. 463H',
    discipline: 'Biographies & History',
    description:
      'A monumental biographical dictionary documenting nearly eight thousand scholars, transmitters, jurists, and public figures who lived in or passed through Baghdād up to the mid-fifth century. Beyond urban history, it serves as a vital repository of ḥadīth criticism and rare transmitted narrations.',
    matchTokens: ['tarikh baghdad'],
  },

  // Uṣūl, Fiqh & Ḥadīth Sciences
  {
    slug: 'al-jami-li-akhlaq-ar-rawi',
    title: 'al-Jāmiʿ li-Akhlāq ar-Rāwī wa-Ādāb as-Sāmiʿ',
    arabicTitle: 'الجامع لأخلاق الراوي وآداب السامع',
    author: 'al-Khaṭīb al-Baghdādī',
    authorSlug: 'al-khatib-al-baghdadi',
    authorDeath: 'd. 463H',
    discipline: 'Uṣūl, Fiqh & Ḥadīth Sciences',
    description:
      'al-Khaṭīb al-Baghdādī’s definitive classical manual on the character of the ḥadīth teacher and the disciplined etiquette of the student of narration. Filled with transmitted stories of the Salaf, it details everything from sincerity of intention and manuscript accuracy to scholarly travels.',
    matchTokens: ['al jami li akhlaq ar rawi', 'al jami li akhlaq al rawi'],
  },
  {
    slug: 'jami-bayan-al-ilm',
    title: 'Jāmiʿ Bayān al-ʿIlm wa-Faḍlihi',
    arabicTitle: 'جامع بيان العلم وفضله',
    author: 'Ibn ʿAbd al-Barr',
    authorSlug: 'ibn-abd-al-barr',
    authorDeath: 'd. 463H',
    discipline: 'Uṣūl, Fiqh & Ḥadīth Sciences',
    description:
      'A magisterial Andalusian treatise by the Ḥāfiẓ of the Maghrib, Ibn ʿAbd al-Barr, exploring the virtue of sacred knowledge, the ethics of teachers and students, and the etiquette of scholarly disagreement. It also offers classic chapters distinguishing sound juristic reasoning from blind imitation (taqlīd).',
    matchTokens: ['jami bayan al ilm'],
  },
  {
    slug: 'ar-risalah-ash-shafii',
    title: 'ar-Risālah',
    arabicTitle: 'الرسالة للإمام الشافعي',
    author: 'Imām ash-Shāfiʿī',
    authorSlug: 'imam-ash-shafii',
    authorDeath: 'd. 204H',
    discipline: 'Uṣūl, Fiqh & Ḥadīth Sciences',
    description:
      'Composed by Imām ash-Shāfiʿī and revised in Egypt, ar-Risālah is the earliest extant systematic treatise establishing the science of Islamic legal theory (Uṣūl al-Fiqh). It articulates the authoritative role of the Prophetic Sunnah alongside the Qurʾān, abrogation, consensus (ijmāʿ), and analogical reasoning (qiyās).',
    matchTokens: ['ar risalah imam ash shafii', 'ar risalah'],
  },
  {
    slug: 'al-itisam-ash-shatibi',
    title: 'al-Iʿtiṣām',
    arabicTitle: 'الاعتصام للشاطبي',
    author: 'Imām ash-Shāṭibī',
    authorSlug: 'imam-ash-shatibi',
    authorDeath: 'd. 790H',
    discipline: 'Uṣūl, Fiqh & Ḥadīth Sciences',
    description:
      'Imām ash-Shāṭibī’s authoritative legal-methodological study authored in eighth-century Granada defining the Sunnah and anatomizing religious innovation (bidʿah). Grounded in legal theory, it distinguishes between true religious innovation, valid public interest (al-maṣlaḥah al-mursalah), and customary practice.',
    matchTokens: ['al itisam'],
  },
  {
    slug: 'muqaddimah-ibn-as-salah',
    title: 'ʿUlūm al-Ḥadīth (Muqaddimah Ibn aṣ-Ṣalāḥ)',
    arabicTitle: 'مقدمة ابن الصلاح في علوم الحديث',
    author: 'Ibn aṣ-Ṣalāḥ',
    authorSlug: 'ibn-as-salah',
    authorDeath: 'd. 643H',
    discipline: 'Uṣūl, Fiqh & Ḥadīth Sciences',
    description:
      'Dictated as lectures at Dār al-Ḥadīth al-Ashrafiyyah in Damascus, this sixty-five-chapter handbook unified the scattered disciplines of ḥadīth criticism into a single curriculum. Nearly every subsequent manual of ḥadīth terminology was written as an abridgment, commentary, or versification of Ibn aṣ-Ṣalāḥ’s work.',
    matchTokens: ['muqaddimah ibn as salah', 'ulum al hadith by ibn as salah'],
  },
  {
    slug: 'nuzhat-an-nazar',
    title: 'Nuzhat an-Naẓar (Sharḥ Nukhbat al-Fikar)',
    arabicTitle: 'نزهة النظر في توضيح نخبة الفكر',
    author: 'al-Ḥāfiẓ Ibn Ḥajar al-ʿAsqalānī',
    authorSlug: 'ibn-hajar-al-asqalani',
    authorDeath: 'd. 852H',
    discipline: 'Uṣūl, Fiqh & Ḥadīth Sciences',
    description:
      'Ibn Ḥajar al-ʿAsqalānī’s own crystal-clear commentary on his concise primer Nukhbat al-Fikar in the sciences of ḥadīth terminology. Admired for its logical precision and pedagogical clarity, it remains the standard intermediate textbook for mastering narrator grading and chain classification.',
    matchTokens: ['nuzhat an nazar'],
  },
];

let cachedScholars: IndexedScholar[] | null = null;
let cachedBooks: IndexedClassicalBook[] | null = null;
let cachedStructuredTexts: Map<string, string> | null = null;
let cachedItemSearchBodies: Map<
  string,
  { titleNorm: string; metaNorm: string; bodyNorm: string; categoryNorm: string }
> | null = null;

function getStructuredReferenceText(item: ContentItem): string {
  if (!cachedStructuredTexts) {
    cachedStructuredTexts = new Map();
    for (const entry of MOCK_DATA) {
      if (entry.structuredArticle) {
        cachedStructuredTexts.set(entry.id, buildStructuredReferenceText(entry));
      }
    }
  }
  return cachedStructuredTexts.get(item.id) || '';
}

function getItemSearchBodies() {
  if (!cachedItemSearchBodies) {
    cachedItemSearchBodies = new Map();
    for (const item of MOCK_DATA) {
      const titleNorm = normalizeLookupText(
        [item.title, item.structuredArticle?.title].filter(Boolean).join(' ')
      );
      const metaNorm = normalizeLookupText(
        [item.summary, item.citation, item.author, item.speaker].filter(Boolean).join(' ')
      );
      const strippedHtml = item.htmlText
        ? item.htmlText.replace(/<[^>]+>/g, ' ').slice(0, 6000)
        : '';
      const structText = getStructuredReferenceText(item);
      const bodyNorm = normalizeLookupText(
        [item.englishText?.slice(0, 6000), strippedHtml, structText].filter(Boolean).join(' ')
      );
      cachedItemSearchBodies.set(item.id, {
        titleNorm,
        metaNorm,
        bodyNorm,
        categoryNorm: normalizeLookupText(item.category),
      });
    }
  }
  return cachedItemSearchBodies;
}

/**
 * Returns ONLY scholars who have at least one published card, treatise, poem,
 * quote, article, PDF, video, or audio in MOCK_DATA.
 */
export function getIndexedScholars(): IndexedScholar[] {
  if (cachedScholars) return cachedScholars;

  cachedScholars = SCHOLAR_CATALOG.map((scholar) => {
    const publications = MOCK_DATA.filter((item) => {
      const haystack = normalizeLookupText(
        [item.author, item.speaker, item.title, item.citation].filter(Boolean).join(' ')
      );
      return matchesAnyToken(haystack, scholar.matchTokens);
    });

    const athar = DAILY_ATHAR_LIST.filter((entry) => {
      const haystack = normalizeLookupText(entry.speaker);
      return matchesAnyToken(haystack, scholar.matchTokens);
    });

    const glossaryTerms = ALL_GLOSSARY_TERMS.filter((term) => {
      const haystack = normalizeLookupText(
        [term.quoteAttribution, term.source].filter(Boolean).join(' ')
      );
      return matchesAnyToken(haystack, scholar.matchTokens);
    });

    const authoredBooks = CLASSICAL_BOOKS_CATALOG.filter(
      (book) => book.authorSlug === scholar.slug
    );

    return {
      ...scholar,
      publications,
      athar,
      glossaryTerms,
      authoredBooks,
      totalEntries: publications.length + athar.length + glossaryTerms.length,
    };
  })
    .filter((s) => s.publications.length > 0)
    .sort((a, b) => a.deathYear - b.deathYear || a.name.localeCompare(b.name));

  return cachedScholars;
}

export function getScholarBySlug(slug: string | undefined): IndexedScholar | undefined {
  if (!slug) return undefined;
  return getIndexedScholars().find((s) => s.slug === slug);
}

/**
 * Returns all 31 classical books cited across the entire site
 * (archive publications, structured article references, Daily Āthār, and Glossary).
 */
export function getIndexedClassicalBooks(): IndexedClassicalBook[] {
  if (cachedBooks) return cachedBooks;

  cachedBooks = CLASSICAL_BOOKS_CATALOG.map((book) => {
    const publications = MOCK_DATA.filter((item) => {
      const haystack = normalizeLookupText(
        [item.citation, item.title, item.summary].filter(Boolean).join(' ')
      );
      return matchesAnyToken(haystack, book.matchTokens);
    });

    const directIds = new Set(publications.map((p) => p.id));

    const mentionedInPublications = MOCK_DATA.filter((item) => {
      if (directIds.has(item.id)) return false;
      const structText = getStructuredReferenceText(item);
      if (structText && matchesAnyToken(structText, book.matchTokens)) {
        return true;
      }
      if (item.htmlText) {
        const htmlPlain = normalizeLookupText(item.htmlText.replace(/<[^>]+>/g, ' '));
        if (matchesAnyToken(htmlPlain, book.matchTokens)) return true;
      }
      return false;
    });

    const athar = DAILY_ATHAR_LIST.filter((entry) => {
      const haystack = normalizeLookupText(entry.source);
      return matchesAnyToken(haystack, book.matchTokens);
    });

    const glossaryTerms = ALL_GLOSSARY_TERMS.filter((term) => {
      const haystack = normalizeLookupText(term.source);
      return matchesAnyToken(haystack, book.matchTokens);
    });

    return {
      ...book,
      publications,
      mentionedInPublications,
      athar,
      glossaryTerms,
      totalEntries:
        publications.length +
        mentionedInPublications.length +
        athar.length +
        glossaryTerms.length,
    };
  })
    .filter((b) => b.totalEntries > 0)
    .sort((a, b) => b.totalEntries - a.totalEntries || a.title.localeCompare(b.title));

  return cachedBooks;
}

export function getClassicalBookBySlug(slug: string | undefined): IndexedClassicalBook | undefined {
  if (!slug) return undefined;
  return getIndexedClassicalBooks().find((b) => b.slug === slug);
}

export interface RelatedEntryMatch {
  item: ContentItem;
  reason: string;
  score: number;
}

/**
 * Computes closely related entries from MOCK_DATA for a given publication
 * based on shared scholar, shared classical book, shared category, and format.
 */
export function getRelatedItems(current: ContentItem, limit = 4): RelatedEntryMatch[] {
  const scholars = getIndexedScholars();
  const books = getIndexedClassicalBooks();

  const currentScholarNames = new Set(
    scholars
      .filter((s) => s.publications.some((p) => p.id === current.id))
      .map((s) => s.name)
  );
  const currentBookTitles = new Set(
    books
      .filter((b) => b.publications.some((p) => p.id === current.id))
      .map((b) => b.title)
  );

  const currentAuthorNorm = normalizeLookupText(current.author || current.speaker);
  const currentCitationNorm = normalizeLookupText(current.citation);

  const scored: RelatedEntryMatch[] = [];

  for (const candidate of MOCK_DATA) {
    if (candidate.id === current.id) continue;

    let score = 0;
    let bestReason = '';

    const sharedBook = books.find(
      (b) =>
        currentBookTitles.has(b.title) &&
        b.publications.some((p) => p.id === candidate.id)
    );
    if (sharedBook) {
      score += 5;
      bestReason = `From ${sharedBook.title.split(' (')[0]}`;
    }

    const sharedScholar = scholars.find(
      (s) =>
        currentScholarNames.has(s.name) &&
        s.publications.some((p) => p.id === candidate.id)
    );
    if (sharedScholar) {
      score += 4;
      if (!bestReason) bestReason = `Related to ${sharedScholar.name}`;
    }

    const candAuthorNorm = normalizeLookupText(candidate.author || candidate.speaker);
    if (currentAuthorNorm && candAuthorNorm && currentAuthorNorm === candAuthorNorm) {
      score += 3;
      if (!bestReason) bestReason = `Same author / speaker`;
    }

    if (candidate.category === current.category) {
      score += 2;
      if (!bestReason) bestReason = `More in ${candidate.category}`;
    }

    if (candidate.type === current.type) {
      score += 0.5;
    }

    const candCitationNorm = normalizeLookupText(candidate.citation);
    if (!sharedBook && currentCitationNorm && candCitationNorm) {
      const currWords = new Set(currentCitationNorm.split(' ').filter((w) => w.length > 5));
      const overlap = candCitationNorm.split(' ').filter((w) => currWords.has(w));
      if (overlap.length >= 2) {
        score += 2;
        if (!bestReason) bestReason = `Related classical reference`;
      }
    }

    if (score > 0) {
      scored.push({
        item: candidate,
        reason: bestReason || `More in ${candidate.category}`,
        score,
      });
    }
  }

  return scored
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return new Date(b.item.dateAdded || 0).getTime() - new Date(a.item.dateAdded || 0).getTime();
    })
    .slice(0, limit);
}

/**
 * Returns matched classical scholars and books for a given ContentItem
 * so the Viewer can display subtle clickable metadata links.
 */
export function getItemIndexLinks(item: ContentItem): {
  scholars: IndexedScholar[];
  books: IndexedClassicalBook[];
} {
  const scholars = getIndexedScholars().filter((s) =>
    s.publications.some((p) => p.id === item.id)
  );
  const books = getIndexedClassicalBooks().filter((b) =>
    b.publications.some((p) => p.id === item.id)
  );
  return { scholars, books };
}

// Generic words too common across Islamic texts to match as standalone glossary cross-links
const GLOSSARY_STOP_TOKENS = new Set([
  'allah',
  'islam',
  'muslim',
  'muslims',
  'quran',
  'hadith',
  'sunnah',
  'imam',
  'shaykh',
  'book',
  'knowledge',
  'faith',
  'heart',
  'prophet',
  'companion',
  'companions',
]);

/**
 * Finds genuinely relevant archive works (PDFs, articles, quotes, poems, videos, audio)
 * for a given GlossaryTerm so readers can jump straight from the Lexicon to primary texts.
 */
export function getRelatedArchiveItemsForGlossaryTerm(
  term: GlossaryTerm,
  limit = 4
): ContentItem[] {
  const rawCandidates = [term.term, term.transliteration, ...(term.aliases || [])].filter(
    (v): v is string => Boolean(v && v.trim())
  );

  // Build normalized tokens stripped of leading Arabic article (al-/as-/at-/ash-/etc.)
  const tokenSet = new Set<string>();
  for (const raw of rawCandidates) {
    const norm = normalizeLookupText(raw);
    if (norm.length >= 4 && !GLOSSARY_STOP_TOKENS.has(norm)) {
      tokenSet.add(norm);
    }
    const withoutArticle = norm.replace(/^(al|as|ash|at|ath|ar|az|ad|an)\s+/, '').trim();
    if (withoutArticle.length >= 4 && !GLOSSARY_STOP_TOKENS.has(withoutArticle)) {
      tokenSet.add(withoutArticle);
    }
  }

  const tokens = Array.from(tokenSet);
  if (tokens.length === 0) return [];

  const bodies = getItemSearchBodies();
  const termCatNorm = normalizeLookupText(term.category);
  const scored: { item: ContentItem; score: number }[] = [];

  for (const item of MOCK_DATA) {
    const entry = bodies.get(item.id);
    if (!entry) continue;

    let score = 0;
    if (matchesAnyToken(entry.titleNorm, tokens)) {
      score += 12;
    }
    if (matchesAnyToken(entry.metaNorm, tokens)) {
      score += 6;
    }
    if (matchesAnyToken(entry.bodyNorm, tokens)) {
      score += 3;
    }

    if (score > 0) {
      if (termCatNorm && entry.categoryNorm.includes(termCatNorm)) {
        score += 1.5;
      }
      if (item.type === 'article' || item.type === 'pdf' || item.type === 'short treatise') {
        score += 1;
      }
      scored.push({ item, score });
    }
  }

  return scored
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return new Date(b.item.dateAdded || 0).getTime() - new Date(a.item.dateAdded || 0).getTime();
    })
    .slice(0, limit)
    .map((s) => s.item);
}

/**
 * Matches a Glossary entry's primary source and quote attribution against the
 * Classical Sources index and the archive-backed Scholars Directory.
 */
export function getGlossarySourceLinks(term: GlossaryTerm): {
  books: IndexedClassicalBook[];
  scholar?: IndexedScholar;
} {
  const sourceNorm = normalizeLookupText(term.source);
  const attrNorm = normalizeLookupText(term.quoteAttribution);

  const books = sourceNorm
    ? getIndexedClassicalBooks().filter((b) => matchesAnyToken(sourceNorm, b.matchTokens))
    : [];

  const scholar = attrNorm
    ? getIndexedScholars().find((s) => matchesAnyToken(attrNorm, s.matchTokens))
    : undefined;

  return { books, scholar };
}

/**
 * Matches a Daily Athar's speaker and cited source to the archive-backed
 * Scholars Directory and Classical Sources index.
 */
export function getAtharIndexLinks(athar: DailyAthar): {
  scholar?: IndexedScholar;
  book?: IndexedClassicalBook;
} {
  const speakerNorm = normalizeLookupText(athar.speaker);
  const sourceNorm = normalizeLookupText(athar.source);

  const scholar = speakerNorm
    ? getIndexedScholars().find((s) => matchesAnyToken(speakerNorm, s.matchTokens))
    : undefined;

  const book = sourceNorm
    ? getIndexedClassicalBooks().find((b) => matchesAnyToken(sourceNorm, b.matchTokens))
    : undefined;

  return { scholar, book };
}
