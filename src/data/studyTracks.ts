export interface StudyTrackStep {
  id: string;
  /** Either an archive ContentItem id (in MOCK_DATA) or a GlossaryTerm id */
  kind: 'publication' | 'glossary';
  targetId: string;
  /** Concise curatorial rationale explaining why this text sits at this step */
  guidance: string;
}

export interface StudyTrack {
  id: string;
  slug: string;
  title: string;
  arabicSubtitle: string;
  category: string;
  level: 'Foundational' | 'Intermediate' | 'Focused Study';
  estimatedReading: string;
  description: string;
  steps: StudyTrackStep[];
}

/**
 * Curated study paths assembled strictly from existing verified works
 * in the Dār al-Waḥī archive and classical glossary.
 */
export const STUDY_TRACKS: StudyTrack[] = [
  {
    id: 'track-creed-sunnah',
    slug: 'foundations-of-creed-and-the-quran',
    title: 'Foundations of Creed & the Uncreated Qurʾān',
    arabicSubtitle: 'أصول الاعتقاد ومسألة القرآن',
    category: 'ʿAqīdah',
    level: 'Foundational',
    estimatedReading: '35–45 min',
    description:
      'Trace the consensus of the Salaf regarding the Speech of Allāh, affirming His Names and Attributes without distortion or denial, and beholding Him in the Hereafter—moving from key theological definitions to primary statements of Imām al-Bukhārī, al-Ājurrī, and classical creedal poems.',
    steps: [
      {
        id: 'step-1',
        kind: 'glossary',
        targetId: 'ithbat',
        guidance:
          'Begin with the foundational principle of Ithbāt: affirming Allāh’s Attributes as transmitted in Revelation without resemblance or distortion.',
      },
      {
        id: 'step-2',
        kind: 'glossary',
        targetId: 'jahmi',
        guidance:
          'Review the origins of the Jahmiyyah so the historical context behind Imām al-Bukhārī’s refutations is immediately clear.',
      },
      {
        id: 'step-3',
        kind: 'publication',
        targetId: '6',
        guidance:
          'Read Imām aṭ-Ṭabarī’s concise treatise Ṣarīḥ as-Sunnah outlining the settled creed of Ahl as-Sunnah on the Qurʾān, Qadar, and Īmān.',
      },
      {
        id: 'step-4',
        kind: 'publication',
        targetId: '11',
        guidance:
          'Study Imām al-Bukhārī’s direct evidence in Khalq Afʿāl al-ʿIbād establishing that the Qurʾān is the uncreated Speech of Allāh.',
      },
      {
        id: 'step-5',
        kind: 'publication',
        targetId: '18',
        guidance:
          'Read al-Bukhārī’s documentation of the consensus of Ahl al-ʿIlm and the Victorious Group upon this creed.',
      },
      {
        id: 'step-6',
        kind: 'publication',
        targetId: '38',
        guidance:
          'Examine Imām al-Ājurrī’s presentation of the believers seeing Allāh on the Day of Resurrection from Kitāb ash-Sharīʿah.',
      },
      {
        id: 'step-7',
        kind: 'publication',
        targetId: '40',
        guidance:
          'Conclude with the famous creedal poem al-Ḥāʾiyyah of Abū Bakr ibn Abī Dāwūd (d. 316H), synthesizing the tenets of Ahl as-Sunnah in verse.',
      },
    ],
  },
  {
    id: 'track-sunnah-manhaj',
    slug: 'adhering-to-the-sunnah-of-the-salaf',
    title: 'Adhering to the Sunnah & Methodology of the Salaf',
    arabicSubtitle: 'لزوم السنة ومنهج السلف الصالح',
    category: 'al-Sunnah',
    level: 'Foundational',
    estimatedReading: '40–55 min',
    description:
      'How the Companions and early Imāms prioritized Prophetic narration over personal opinion, guarded the chains of transmission, and distinguished authentic Prophetic devotion from later innovations.',
    steps: [
      {
        id: 'step-1',
        kind: 'glossary',
        targetId: 'salaf',
        guidance:
          'Establish who as-Salaf aṣ-Ṣāliḥ are and why their collective understanding carries authoritative weight.',
      },
      {
        id: 'step-2',
        kind: 'publication',
        targetId: '37',
        guidance:
          'Read the statement of ʿAlī ibn Abī Ṭālib (d. 40H): refusing to abandon a Prophetic Sunnah for the word of any person.',
      },
      {
        id: 'step-3',
        kind: 'publication',
        targetId: '30',
        guidance:
          'Observe how the Companions’ students placed the established Sunnah above even the juristic view of Ibn ʿAbbās.',
      },
      {
        id: 'step-4',
        kind: 'publication',
        targetId: '35',
        guidance:
          'Reflect on Sufyān ibn ʿUyaynah’s maxim: the Messenger of Allāh ﷺ is the greatest standard against which all matters are weighed.',
      },
      {
        id: 'step-5',
        kind: 'publication',
        targetId: '42',
        guidance:
          'Read ʿUmar ibn ʿAbd al-ʿAzīz’s historic directive to record the Sunnah lest knowledge vanish with the passing of scholars.',
      },
      {
        id: 'step-6',
        kind: 'publication',
        targetId: '43',
        guidance:
          'Study Imām Aḥmad ibn Ḥanbal’s praise of the carriers of narration as “the lamps of Islām.”',
      },
      {
        id: 'step-7',
        kind: 'publication',
        targetId: '46',
        guidance:
          'Finish with the structured methodological examination of al-Taṣawwuf from the perspective of Ahl as-Sunnah wa-l-Jamāʿah.',
      },
    ],
  },
  {
    id: 'track-heart-softeners',
    slug: 'guarding-the-tongue-and-purifying-the-heart',
    title: 'Guarding the Tongue, Zuhd & Purification of the Heart',
    arabicSubtitle: 'الزهد والرقائق وحفظ اللسان',
    category: 'Heart-Softeners',
    level: 'Focused Study',
    estimatedReading: '30–40 min',
    description:
      'A disciplined sequence of classical narrations from Kitāb az-Zuhd of Imām Aḥmad, Wakīʿ ibn al-Jarrāḥ, and Abū Ḥātim ar-Rāzī addressing speech, quiet devotion, sincerity, and habitual righteousness.',
    steps: [
      {
        id: 'step-1',
        kind: 'glossary',
        targetId: 'zuhd',
        guidance:
          'Clarify the classical definition of Zuhd according to the Salaf—detachment of the heart from what brings no benefit in the Hereafter.',
      },
      {
        id: 'step-2',
        kind: 'publication',
        targetId: '32',
        guidance:
          'Start with ʿAbdullāh ibn Masʿūd’s counsel from Wakīʿ’s Kitāb az-Zuhd on training the soul into good habits.',
      },
      {
        id: 'step-3',
        kind: 'publication',
        targetId: '33',
        guidance:
          'Read Ibn Masʿūd’s sobering warning that nothing deserves prolonged restraint more than the tongue.',
      },
      {
        id: 'step-4',
        kind: 'publication',
        targetId: '31',
        guidance:
          'Pair that with Anas ibn Mālik’s narration: “Silence is wisdom, and few are those who practice it.”',
      },
      {
        id: 'step-5',
        kind: 'publication',
        targetId: '27',
        guidance:
          'Read the narration recorded by Imām Mālik in al-Muwaṭṭaʾ concerning refraining from ill speech even toward animals.',
      },
      {
        id: 'step-6',
        kind: 'publication',
        targetId: '45',
        guidance:
          'Reflect on Ibrāhīm ibn Adham’s six steep obstacles one must cross to attain the rank of the righteous.',
      },
      {
        id: 'step-7',
        kind: 'publication',
        targetId: '39',
        guidance:
          'Close with ʿAbdullāh ibn al-Mubārak’s moving poem Yā ʿĀbida al-Ḥaramayn sent from the frontier to al-Fuḍayl ibn ʿIyāḍ.',
      },
      {
        id: 'step-8',
        kind: 'publication',
        targetId: '36',
        guidance:
          'Continue deeper into the complete translated treatise Kitāb az-Zuhd by Abū Ḥātim ar-Rāzī (d. 277H).',
      },
    ],
  },
  {
    id: 'track-hereafter-imams',
    slug: 'remembrance-of-death-and-the-imams-of-hadith',
    title: 'Remembrance of Death & the Legacy of the Ḥadīth Imāms',
    arabicSubtitle: 'ذكر الموت وسير أئمة الحديث',
    category: 'Ḥadīth',
    level: 'Intermediate',
    estimatedReading: '45–60 min',
    description:
      'Pair classical works on the Hereafter and Paradise with verified historical accounts of how the great Imāms of the Sunnah lived, preserved narration, and met their Lord.',
    steps: [
      {
        id: 'step-1',
        kind: 'glossary',
        targetId: 'isnad',
        guidance:
          'Review why the Isnād is the backbone of Islamic historical and religious verification.',
      },
      {
        id: 'step-2',
        kind: 'glossary',
        targetId: 'jarh-tadil',
        guidance:
          'Understand the science of al-Jarḥ wa-t-Taʿdīl practiced by the great critics of the 3rd century Hijri.',
      },
      {
        id: 'step-3',
        kind: 'publication',
        targetId: '41',
        guidance:
          'Read Muʿādh ibn Jabal’s invitation: “Sit with us; let us believe for an hour,” grounding knowledge in living īmān.',
      },
      {
        id: 'step-4',
        kind: 'publication',
        targetId: '47',
        guidance:
          'Study the verified historical dossier on the departures and funerals of the Six Imāms of the Sunnah with full takhrīj.',
      },
      {
        id: 'step-5',
        kind: 'publication',
        targetId: '7',
        guidance:
          'Explore Ibn Abī ad-Dunyā’s classical compilation Those Who Lived After Death (Man ʿĀsha Baʿda al-Mawt).',
      },
      {
        id: 'step-6',
        kind: 'publication',
        targetId: '8',
        guidance:
          'Conclude by reading The Book of Paradise (Kitāb al-Jannah) to anchor the heart in longing for the Hereafter.',
      },
    ],
  },
];
