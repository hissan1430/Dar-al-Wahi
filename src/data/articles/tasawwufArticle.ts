import { StructuredArticle, ArticleBlock } from '../../types/article';

export const TASAWWUF_ARTICLE: StructuredArticle = {
  title:
    '*Al-Taṣawwuf* Between Its Prophetic Foundation and Later Deviation: A Methodological Examination from the Perspective of *Ahl al-Sunnah wa al-Jamāʿah*',
  author: 'Abū Mundhir ar-Ruwāndī',
  publicationDate: '3 Rajab 1448 AH / 13 December 2026 CE',
  colophonDate: '3 Rajab 1448 AH (13 December 2026 CE)',
  introParagraphs: [
    'Few terms within the Islamic intellectual and historical tradition have been subjected to greater semantic confusion—or have provoked sharper polarization—than the term *taṣawwuf*. In contemporary parlance, the designation is routinely equated with later speculative mysticism, antinomian claims, saint-veneration, innovated liturgical gatherings, and partisan orders (*ṭuruq*) wholly unknown to the earliest generations of Islām. Conversely, an unexamined, blanket dismissal of the word without historical inquiry or methodological precision risks obscuring a vital and foundational dimension of the religion itself: namely, the **purification of the soul (*tazkiyat al-nafs*)**, the realization of ***iḥsān*** (spiritual excellence and watchfulness), detachment from the allure of the transient world (***zuhd***), and the cultivation of pure, sincere servitude (***ʿubūdiyyah***) to Allāh (*Subḥānahu wa Taʿālā*).',
    'To evaluate this subject with justice, clarity, and intellectual rigor, one must return to the established methodology (*manhaj*) of the ***Salaf al-Ṣāliḥ*** (the Righteous Predecessors)—weighing terminology, historical developments, spiritual states, and scholarly attributions upon **the sole decisive criterion of the Noble Qurʾān and the authentic Prophetic Sunnah**. When the matter is examined through this lens, a clear and unmistakable demarcation emerges between **authentic early *taṣawwuf***—which denoted an inward discipline anchored in *Tawḥīd*, *ittibāʿ* (strict adherence to the Messenger ﷺ), and upright character—and **the later heretical, innovated *ṣūfism*** that attached itself to its name while departing from its reality.',
  ],
  chapters: [
    {
      id: 'chapter-1',
      roman: 'Chapter I',
      title: 'Conceptual Definitions, Linguistic Derivations, and Historical Genesis',
      subchapters: [
        {
          id: 'subchapter-1-1',
          number: '1.1',
          title: 'Classical Definitions of *Taṣawwuf* Among the Scholars of Islām',
          blocks: [
            {
              type: 'paragraph',
              text: 'Before passing judgment upon any discipline or label, methodological soundness requires establishing how the classical authorities of Islām defined it in its original, uncorrupted sense. **Imām Jalāl al-Dīn al-Suyūṭī** (*raḥimahullāh*) provides a succinct and penetrating definition in his lexicon of scholarly terms:',
            },
            {
              type: 'quote',
              paragraphs: [
                '“***Taṣawwuf*:** It is **the knowledge of the inherited principles for rectifying one’s deeds, outwardly and inwardly.**”¹',
              ],
            },
            {
              type: 'paragraph',
              text: 'Observe the exactness of this formulation: it anchors *taṣawwuf* in **“the inherited principles” (*al-uṣūl al-mawrūthah*)**—that is, principles inherited from Prophetic revelation rather than invented through speculative philosophy—and makes the rectification of outward action (*ẓāhiran*) inseparable from the rectification of inward intent and state (*bāṭinan*).',
            },
            {
              type: 'paragraph',
              text: 'Elaborating further upon both the linguistic derivation and the spiritual progression denoted by the term, **Shaykh ʿAbd al-Qādir al-Jīlānī** (*raḥimahullāh*) dedicates a specific chapter in *al-Ghunyah* titled *“What is the mutaṣawwif (someone trying to be a Ṣūfī), and who is the ṣūfī?”*, wherein he states:',
            },
            {
              type: 'quote',
              paragraphs: [
                '“**As for the *mutaṣawwif* (one who strives to be a *Ṣūfī*):** he is the one who exerts effort to become a *Ṣūfī*, striving through his own toil to attain that state. When someone takes on this discipline and adopts the way of the people [*of taṣawwuf*], applying himself to it, he is called a *mutaṣawwif*—just as one who puts on a shirt (*qamīṣ*) is said to have ‘shirted himself’ (*taqammaṣa*), and one who puts on a cloak (*dirāʿah*) is said to have ‘cloaked himself’ (*tadarraʿa*); so one says *mutaqammiṣ* and *mutadarriʿ*. Likewise, one who enters into asceticism (*zuhd*) is called a *mutazahhid*. But when he reaches the culmination of his asceticism, attains its fullness, comes to detest worldly things, and passes away from them—so that each of the two [himself and the world] abandons the other—he is then called a *zāhid* (ascetic).',
                'Then things come to him while he neither desires them nor detests them, but rather submits to Allāh’s command concerning them, and awaits Allāh’s decree regarding them. Such a one is called *mutaṣawwif* and *ṣūfī*, once characterized by this quality. He is, in origin, *ṣūfī* on the pattern of *fawʿal*, derived from *muṣāfāh* (purification and sincere friendship)—meaning a servant whom the Truth, Mighty and Majestic, has purified for Himself. For this reason it has been said: **the *Ṣūfī* is one who is pure (*ṣāfī*) from the afflictions of the soul, empty of its blameworthy traits, walking upon its praiseworthy ways, holding fast to the realities (*ḥaqāʾiq*), his heart not resting in reliance upon any of the created beings.**',
                'And it has been said: ***taṣawwuf* is truthfulness (*ṣidq*) with the Real (*al-Ḥaqq*) and good character (*ḥusn al-khuluq*) with creation.**',
                '**As for the difference between the *mutaṣawwif* and the *ṣūfī*:** the *mutaṣawwif* is the beginner, while the *ṣūfī* is the one who has reached the end. The *mutaṣawwif* is one setting out upon the path of connection (*waṣl*), while the *ṣūfī* is one who has traversed the path and arrived at the One to whom traversal and arrival lead.',
                'The *mutaṣawwif* is one who carries [a burden], while the *ṣūfī* is one who is carried. The *mutaṣawwif* carries every burden, heavy and light, bearing it until his lower self dissolves, his passion departs, and his will and desires vanish entirely—so he becomes pure (*ṣāfī*), and is thus named *ṣūfī*. Having borne [this burden], he becomes one carried by the wheel of divine will (*mashīʾah*), one whose soul has been nurtured, a wellspring of knowledge and wisdom, a house of security and light, a refuge of the saints (*awliyāʾ*) and the substitutes (*abdāl*)—their resort, their return, their breathing-space, their repose, and their joy. For he is the very eye of the necklace, the pearl of the crown, the vantage-point of the Lord.”²',
              ],
            },
            {
              type: 'paragraph',
              text: 'It should be noted from a sound Salafī standpoint that while later esotericists misappropriated rhetorical expressions such as those appearing at the conclusion of this passage to fabricate hidden cosmological hierarchies, Shaykh ʿAbd al-Qādir al-Jīlānī himself **explicitly bound the entire path to the creed of the *Salaf al-Ṣāliḥ* and the strict limits of the *Sharīʿah***, as his own statements in subsequent chapters of the very same work prove beyond doubt.',
            },
            {
              type: 'paragraph',
              text: 'Highlighting the ethical essence of authentic *taṣawwuf*, **Imām Ibn Qayyim al-Jawziyyah** (*raḥimahullāh*) affirms in *Madārij al-Sālikīn* that spiritual purification is inseparable from refined character:',
            },
            {
              type: 'quote',
              paragraphs: [
                '“The second: ‘Extending one’s character toward creation with expansiveness,’ and this is the reality of *taṣawwuf*, for as some of the people of spiritual knowledge said: **‘*Taṣawwuf* is character (*khuluq*); so whoever surpasses you in character has surpassed you in *taṣawwuf*.’** For indeed, good character and the purification of the soul through noble manners indicate the expansiveness of the heart of its possessor, the nobility of his soul, and his natural disposition.”³',
              ],
            },
            {
              type: 'paragraph',
              text: 'Complementing these definitions, **al-Ḥāfiẓ Abū Nuʿaym al-Iṣfahānī** (*raḥimahullāh*) summarizes the core thematic structure of the early masters’ discourse in the introduction to *Ḥilyat al-Awliyāʾ*, placing ***Tawḥīd*** at the very apex of their concern:',
            },
            {
              type: 'quote',
              paragraphs: [
                '“We have mentioned in other books many of the responses given by their masters regarding *taṣawwuf*, and the variety of their expressions—each having answered according to his own spiritual state.',
                'The discourse of the *Ṣūfīs* comprises **three categories**: **the first** is their allusions to ***Tawḥīd*** (the Oneness of Allāh); **the second** is their discourse on ***al-Murād*** (the Object sought/the Divine Beloved) and its ranks; and **the third** is on ***al-Murīd*** (the seeker) and his states. Each of these three categories then contains issues and sub-branches too numerous to fully enumerate. The first of their foundational principles is ***ʿirfān*** (gnosis/true knowledge of Allāh), followed by the mastery of service (*khidmah*) and steadfast perseverance (*idmān*).”⁴',
              ],
            },
            {
              type: 'paragraph',
              text: 'Immediately preceding this summary on the very same page, Abū Nuʿaym transmits several concise early answers that confirm this uniform focus upon sincerity, devotion, and upright conduct—including the reply of **al-Sarī al-Saqaṭī** (*raḥimahullāh*) when asked about *taṣawwuf*: *“Taṣawwuf is noble character (khuluq karīm), which the Noble One brings forth unto a noble people,”* as well as the description of the true *Ṣūfī* as *“one whose heart is purified and remains pure, who treads the path of al-Muṣṭafā (ﷺ), casts the world behind his back, and makes his desires taste estrangement,”* and *“magnifying the command of Allāh and showing compassion toward the servants of Allāh.”*⁵',
            },
          ],
        },
        {
          id: 'subchapter-1-2',
          number: '1.2',
          title: 'Historical Genesis in Baṣrah and the Rank of *Ṣiddīqiyyah*',
          blocks: [
            {
              type: 'paragraph',
              text: 'To understand how the term *ṣūfī* entered Islamic usage historically—and to avoid projecting later sectarian realities backward onto early righteous worshippers—one turns to the authoritative historical exposition of **Shaykh al-Islām Aḥmad ibn ʿAbd al-Ḥalīm Ibn Taymiyyah** (*raḥimahullāh*). He explains that the term emerged neither as a foreign import nor as a rival creed, but as an outward description of ascetics in Baṣrah parallel to the jurists of Kūfah:',
            },
            {
              type: 'quote',
              paragraphs: [
                '“When it is known that **the origin of *taṣawwuf* was from Baṣrah**, and that there were in it those who followed the path of worship (*ʿibādah*) and asceticism (*zuhd*) through independent striving (*ijtihād*), just as in Kūfah there were those who followed the path of jurisprudence (*fiqh*) and knowledge (*ʿilm*) through independent striving—these [Baṣrans] were attributed to the outward garb, which is **the wearing of wool (*ṣūf*)**. So one of them was called ‘*Ṣūfī*,’ though their path was not restricted to the wearing of wool, nor did they make it obligatory, nor did they attach the matter to it; rather, they were ascribed to it because it was the outward appearance of their state. Then *taṣawwuf* among them has known realities and states which they have spoken about regarding its limits, its conduct, and its character, as some of them said: ‘The *Ṣūfī* is the one who has been purified of turbidity, filled with reflection, for whom gold and stone are equal,’ ‘*Taṣawwuf* is the concealment of [spiritual] meanings and the abandonment of [false] claims,’ and similar sayings. And they take the *Ṣūfī* toward **the meaning of the *ṣiddīq* (the truthful one)**, and the most excellent of creation after the prophets are the *ṣiddīqūn*, as Allāh Almighty said: *‘So those are with the ones whom Allāh has favored of the prophets, the truthful (ṣiddīqīn), the martyrs, and the righteous—and excellent are those as companions.’*”⁶ ⁷',
              ],
            },
            {
              type: 'paragraph',
              text: 'Ibn Taymiyyah then establishes a crucial methodological qualification that refutes the exaggerated claims of those who elevated later *ṣūfīs* above the *Salaf al-Ṣāliḥ*:',
            },
            {
              type: 'quote',
              paragraphs: [
                '“For this reason, they hold that there is none after the prophets more excellent than the *Ṣūfī*. But **he is, in reality, a type of *ṣiddīq***—he is the *ṣiddīq* who specialized in asceticism and worship in the manner they strove after, so the *ṣiddīq* was among the people of this path, just as one says: the *ṣiddīqs* of the scholars, and the *ṣiddīqs* of the rulers. So **he is more specific than the absolute *ṣiddīq*, and less than the complete *ṣiddīq* of the *ṣiddīqiyyah* from among the Companions (*Ṣaḥābah*), the Successors (*Tābiʿūn*), and the Successors of the Successors (*Tābiʿ al-Tābiʿīn*).**',
                'So when it is said of those ascetics and worshippers among the Baṣrans that they are *ṣiddīqūn*, it is like saying of the leading jurists among the people of Kūfah that they too are *ṣiddīqūn*—each according to the path he followed in obeying Allāh and His Messenger, according to his own striving. They may be among the foremost of the *ṣiddīqīn* relative to their own time, being the most complete *ṣiddīqs* of their era, while **the *ṣiddīq* of the first generation is more complete than them.** The *ṣiddīqūn* have degrees and types; for this reason, each of them is found to have a category of states and acts of worship which he verified, mastered, and which predominated in him, even though another may be more complete and more excellent than him in a different category.”⁸',
              ],
            },
            {
              type: 'paragraph',
              text: 'Upon closer scrutiny, this explanation resolves an entire spectrum of historical misunderstandings. The Companions (*raḍiyallāhu ʿanhum*) possessed **complete *ṣiddīqiyyah***—combining knowledge, *jihād*, *zuhd*, leadership, and worship—and therefore required no narrower label. When later generations specialized in particular branches of obedience, the most sincere among the ascetics attained a specific type of *ṣiddīqiyyah* within their era, while remaining beneath the comprehensive rank of the first three praised generations.',
            },
          ],
        },
        {
          id: 'subchapter-1-3',
          number: '1.3',
          title: 'The Threefold Classification of Those Ascribed to *Taṣawwuf*',
          blocks: [
            {
              type: 'paragraph',
              text: 'As generations passed and institutional forms multiplied, the label *ṣūfī* ceased to denote a single homogeneous reality. **Shaykh al-Islām Ibn Taymiyyah** records this historical branching and establishes a sharp three-tier taxonomy that remains indispensable for distinguishing truth from pretension:',
            },
            {
              type: 'quote',
              paragraphs: [
                '“This, then, is the origin of *taṣawwuf*. Thereafter it branched out and diversified, and the *Ṣūfīs* became **‘three types’**: **the *Ṣūfīs* of Realities (*Ṣūfiyyat al-Ḥaqāʾiq*)**, **the *Ṣūfīs* of Provisions (*Ṣūfiyyat al-Arzāq*)**, and **the *Ṣūfīs* of Outward Form (*Ṣūfiyyat al-Rasm*)**.',
                '**As for the ‘*Ṣūfīs* of Realities’**—they are those we have described.',
                '**As for the ‘*Ṣūfīs* of Provisions’**—they are those for whom endowments (*awqāf*) have been designated, such as the [*Ṣūfī*] lodges (*khawāniq*). It is not required of these that they be among the people of realities, for that is rare, and most of the people of realities do not characterize themselves by attachment to the lodges. But **three conditions are required of them**: **the first** is legal integrity (*ʿadālah sharʿiyyah*), such that they perform the obligatory duties and avoid the forbidden things; **the second** is being disciplined by the etiquettes of the people of the path, which are the legally prescribed etiquettes for the most part—as for innovated, man-made etiquettes (*al-ādāb al-bidʿiyyah al-waḍʿiyyah*), no attention is to be paid to them; and **the third** is that none of them should be attached to the excess of worldly things. As for one who is a hoarder of wealth, or one who is not characterized by praiseworthy traits and is not disciplined by the legally prescribed etiquettes, or is corrupt (*fāsiq*), then he does not deserve that [designation].',
                '**As for the ‘*Ṣūfīs* of Outward Form’**—they are those who confine themselves to the mere ascription, so their concern is with the clothing and the man-made etiquettes and the like of that. So these, among the *Ṣūfīs*, are in the position of one who confines himself to the dress of the people of knowledge or the people of *jihād*, and some type of their sayings and actions, such that the ignorant person supposes, as to the reality of his affair, that he is one of them, when he is not one of them.”⁹',
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'chapter-2',
      roman: 'Chapter II',
      title: 'The Scriptural Foundations of *Taṣawwuf* in the Noble Qurʾān',
      subchapters: [
        {
          id: 'subchapter-2-1',
          number: '2.1',
          title: '*Tawḥīd* and Obedience as the Non-Negotiable Bedrock',
          blocks: [
            {
              type: 'paragraph',
              text: 'Valid *taṣawwuf* is—and must remain—strictly upon the Qurʾān and the Sunnah. Allāh (*Subḥānahu wa Taʿālā*) created mankind for the sole purpose of worshipping Him alone, and in order to worship Him rightly, the servant must obey Allāh and His Messenger (ﷺ) in all cases and matters, both inward and outward. Allāh (*Subḥānahu wa Taʿālā*) states:',
            },
            {
              type: 'scripture',
              arabic:
                'وَمَن يُطِعِ اللَّهَ وَالرَّسُولَ فَأُولَٰئِكَ مَعَ الَّذِينَ أَنْعَمَ اللَّهُ عَلَيْهِم مِّنَ النَّبِيِّينَ وَالصِّدِّيقِينَ وَالشُّهَدَاءِ وَالصَّالِحِينَ ۚ وَحَسُنَ أُولَٰئِكَ رَفِيقًا ۝ ذَٰلِكَ الْفَضْلُ مِنَ اللَّهِ ۚ وَكَفَىٰ بِاللَّهِ عَلِيمًا',
              translation:
                '*“And whoever obeys Allāh and the Messenger will be in the company of those blessed by Allāh: the prophets, the people of truth, the martyrs, and the righteous—what honorable company! (4:69) This is Allāh’s favor, and Allāh fully knows [who deserves it]. (4:70)”*¹⁰',
            },
            {
              type: 'paragraph',
              text: 'Upon the creed of *Ahl al-Sunnah wa al-Jamāʿah*, ***Tawḥīd* (singling out Allāh alone in His Lordship, His Worship, and His Names and Attributes) is the absolute foundation of *taṣawwuf*.** All good deeds, ascetical exertions, and spiritual claims are rendered utterly worthless without pure *Tawḥīd*, as Allāh (*Subḥānahu wa Taʿālā*) declares:',
            },
            {
              type: 'scripture',
              arabic:
                'قُلْ هَلْ نُنَبِّئُكُم بِالْأَخْسَرِينَ أَعْمَالًا ۝ الَّذِينَ ضَلَّ سَعْيُهُمْ فِي الْحَيَاةِ الدُّنْيَا وَهُمْ يَحْسَبُونَ أَنَّهُمْ يُحْسِنُونَ صُنْعًا ۝ أُولَٰئِكَ الَّذِينَ كَفَرُوا بِآيَاتِ رَبِّهِمْ وَلِقَائِهِ فَحَبِطَتْ أَعْمَالُهُمْ فَلَا نُقِيمُ لَهُمْ يَوْمَ الْقِيَامَةِ وَزْنًا',
              translation:
                '*“Say, [O Muḥammad], ‘Shall we [believers] inform you of the greatest losers as to [their] deeds? (18:103) [They are] those whose effort is lost in worldly life, while they think that they are doing well in work.’ (18:104) Those are the ones who disbelieve in the verses of their Lord and in [their] meeting Him, so their deeds have become worthless; and We will not assign to them on the Day of Resurrection any weight [i.e., importance]. (18:105)”*¹¹',
            },
            {
              type: 'paragraph',
              text: 'This fundamental principle of acceptance is succinctly articulated by the renowned *Imām* and early ascetic of the *Salaf*, **al-Fuḍayl ibn ʿIyāḍ** (*raḥimahullāh*, d. 187 AH), in explaining the Qurʾānic phrase *“which of you is best in deed”* (*aḥsanu ʿamalā*): *“The most sincere of them (akhlaṣuhu) and the most correct of them (aṣwabuhu). For indeed, if a deed is sincere yet not correct, it will not be accepted; and if it is correct yet not sincere, it will not be accepted—**until it is both sincere and correct. Sincere means that it is solely for Allāh, and correct means that it is upon the Sunnah.**”*¹²',
            },
            {
              type: 'paragraph',
              text: 'In complete harmony with this Salafī foundation, **Shaykh ʿAbd al-Qādir al-Jīlānī** (*raḥimahullāh*) opens his chapter in *al-Ghunyah* titled *“Concerning What Is Obligatory Upon the Beginner in This Path: Firstly, and what is obligatory upon him of etiquette with the Shaykh; Secondly, what is obligatory upon the Shaykh in disciplining the disciple”* by making **sound Salafī *ʿaqīdah*** the very first obligation:',
            },
            {
              type: 'quote',
              paragraphs: [
                '“**As for what is obligatory upon the beginner disciple in this path:**',
                '**The correct belief (*al-iʿtiqād al-ṣaḥīḥ*) which is the foundation**, so that he be **upon the creed of the Righteous Predecessors (*ʿaqīdat al-Salaf al-Ṣāliḥ*)**, the people of the ancient Sunnah (*Ahl al-Sunnah al-Qadīmah*), the Sunnah of the Prophets and Messengers, the Companions and the Followers, and the saints and the truthful ones, according to what has preceded of its mention and explanation throughout the book.',
                'So upon him is **holding fast to the Book and the Sunnah and acting by them in command and prohibition, principle and branch**, making them his two wings by which he flies upon the path leading to Allāh (*ʿAzza wa Jall*), then truthfulness in striving, until he finds guidance, and direction to Him and the guide, and a leader who leads him, then a companion who comforts him, and a resting place wherein he rests in the state of his exhaustion and fatigue and darkness at the stirring of his desires and pleasures and the slips of his soul and his misguiding caprice, and his nature fashioned upon sluggishness and halting from journeying upon the path. Allāh (*ʿAzza wa Jall*) said: *‘And those who strive for Us—We will surely guide them to Our ways.’* [Sūrah al-ʿAnkabūt: 69]. And the wise one said: ‘Whoever seeks and strives, finds.’',
                'Thus **by belief he attains knowledge of the Reality (*ʿilm al-ḥaqīqah*), and by striving there is made possible for him the traversing of the Path (*sulūk al-ṭarīqah*).**”¹³',
              ],
            },
          ],
        },
        {
          id: 'subchapter-2-2',
          number: '2.2',
          title: 'The Qurʾānic Evidences for the Stations (*Maqāmāt*)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Indeed, all of the authentic stations (*maqāmāt*) and states (*aḥwāl*) discussed in classical *taṣawwuf*—which constitute the true subject matter of spiritual purification—are grounded upon clear evidences from the Noble Qurʾān. Examining the primary stations individually demonstrates that each one derives directly from revelation:',
            },
            {
              type: 'list',
              items: [
                {
                  text: '**Striving Against the Self (*Mujāhadat al-Nafs*):** This striving constitutes the very beginning of the path to Allāh, and it is based upon verses such as His saying, Exalted is He:',
                  subItems: [
                    '*“As for those who struggle in Our cause, We will surely guide them along Our Way. And Allāh is certainly with the good-doers.”* (Sūrah al-ʿAnkabūt, 29:69)¹⁴',
                    '*“And as for those who were in awe of standing before their Lord and restrained themselves from [evil] desires.”* (Sūrah al-Nāziʿāt, 79:40)¹⁵',
                    '*“Indeed, the soul is certainly prone to evil.”* (Sūrah Yūsuf, 12:53)¹⁶',
                  ],
                },
                {
                  text: '**God-Consciousness (*Taqwā*):** A foundational station such as the station of *taqwā* is based directly upon His saying:',
                  subItems: [
                    '*“Surely the most noble of you in the sight of Allāh is the most righteous among you.”* (Sūrah al-Ḥujurāt, 49:13)¹⁷',
                  ],
                },
                {
                  text: '**Asceticism (*Zuhd*):** Detachment from the illusions of the world is grounded in His saying:',
                  subItems: [
                    '*“Say, [O Prophet], ‘The enjoyment of this world is so little, whereas the Hereafter is far better for those mindful [of Allāh].’”* (Sūrah al-Nisāʾ, 4:77)¹⁸',
                    'And upon a verse praising selfless altruism such as: *“They give [them] preference over themselves even though they may be in need.”* (Sūrah al-Ḥashr, 59:9)¹⁹',
                  ],
                },
                {
                  text: '**Reliance Upon Allāh (*Tawakkul*):** The station of complete trust and reliance upon Allāh is based upon His sayings:',
                  subItems: [
                    '*“And whoever puts their trust in Allāh, then He [alone] is sufficient for them.”* (Sūrah al-Ṭalāq, 65:3)²⁰',
                    '*“And in Allāh let the believers put their trust.”* (Sūrah Āl ʿImrān, 3:122)²¹',
                  ],
                },
                {
                  text: '**Gratitude (*Shukr*):** The station of gratitude is derived from His promise:',
                  subItems: [
                    '*“If you are grateful, I will certainly give you more.”* (Sūrah Ibrāhīm, 14:7)²²',
                  ],
                },
                {
                  text: '**Patience (*Ṣabr*):** The station of steadfast patience is anchored in His command:',
                  subItems: [
                    '*“Be patient! Your patience is only through Allāh.”* (Sūrah al-Naḥl, 16:127)²³',
                  ],
                },
                {
                  text: '**Contentment (*Riḍā*):** As for the station of contentment with Allāh’s decree and worship, it is explicitly mentioned in His saying:',
                  subItems: [
                    '*“Allāh is pleased with them and they are pleased with Him.”* (Sūrah al-Māʾidah, 5:119)²⁴',
                  ],
                },
                {
                  text: '**Modesty and Reverent Shame (*Ḥayāʾ*):** The station of *ḥayāʾ* before the Creator traces back directly to His rhetorical admonition:',
                  subItems: [
                    '*“Does he not know that Allāh sees [all]?”* (Sūrah al-ʿAlaq, 96:14)²⁵',
                  ],
                },
                {
                  text: '**Spiritual Poverty (*Faqr*):** Signifying utter existential neediness before Allāh, this station is grounded in His saying:',
                  subItems: [
                    '*“O humanity! It is you who stand in need of Allāh, while Allāh [alone] is the Self-Sufficient, Praiseworthy.”* (Sūrah Fāṭir, 35:15)²⁶',
                    'And His saying concerning our master Prophet Mūsā (*ʿalayhi al-salām*): *“My Lord! I am truly in [desperate] need of whatever provision You may have in store for me.”* (Sūrah al-Qaṣaṣ, 28:24)²⁷',
                  ],
                },
                {
                  text: '**Mutual Love Between the Servant and the Lord (*Maḥabbah*):** There is also the elevated station of love, which is explicitly indicated in His saying:',
                  subItems: [
                    '*“O believers! Whoever among you abandons their faith, Allāh will replace them with others who love Him and are loved by Him.”* (Sūrah al-Māʾidah, 5:54)²⁸',
                    'Crucially, as *Ahl al-Sunnah* emphasize, Allāh Himself established the sole verifiable test of this love in Sūrah Āl ʿImrān (3:31): *“Say, [O Muḥammad], ‘If you should love Allāh, then follow me, [so] Allāh will love you.’”*²⁹',
                  ],
                },
                {
                  text: '**Knowledge Attained Through *Taqwā*, Virtuous Character, and Divine Guidance:** Classical discussions concerning deeper understanding and insight granted through *taqwā* draw upon verses such as:',
                  subItems: [
                    '*“Be mindful of Allāh, and Allāh will teach you.”* (Sūrah al-Baqarah, 2:282)³⁰',
                    'And His saying regarding al-Khiḍr: *“Then they found one of Our servants, whom We had blessed with mercy from Us and enlightened with knowledge from Our Own Presence.”* (Sūrah al-Kahf, 18:65)³¹',
                    'From the methodology of the *Salaf*, it must be clarified here that while *taqwā* genuinely brings about divinely granted clarity (*furqān*) and sound insight (*firāsah*) in comprehending the *Sharīʿah*, **the account of Mūsā and al-Khiḍr (*ʿalayhimā al-salām*) can never be misused—as later antinomian *ṣūfīs* attempted—to claim an esoteric knowledge (*ʿilm ladunnī*) that permits anyone to depart from the final, universal *Sharīʿah* of Muḥammad (ﷺ).**',
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'subchapter-2-3',
          number: '2.3',
          title: 'The Qurʾānic Evidences for the Inward States (*Aḥwāl*) and Practical Devotions',
          blocks: [
            {
              type: 'paragraph',
              text: 'Just as the stations (*maqāmāt*) rest upon Qurʾānic texts, the inward states (*aḥwāl*) and practical spiritual exercises likewise derive directly from the Noble Qurʾān:',
            },
            {
              type: 'list',
              items: [
                {
                  text: '**The State of Fear (*Khawf*):** Based upon His saying:',
                  subItems: [
                    '*“They call upon their Lord with hope and fear.”* (Sūrah al-Sajdah, 32:16)³²',
                  ],
                },
                {
                  text: '**The State of Hope (*Rajāʾ*):** Grounded in a verse such as His saying:',
                  subItems: [
                    '*“Whoever hopes for the meeting with Allāh, then Allāh’s appointed time will certainly come.”* (Sūrah al-ʿAnkabūt, 29:5)³³',
                  ],
                },
                {
                  text: '**The State of Sorrow (*Ḥuzn*):** Rooted in His saying:',
                  subItems: [
                    '*“And they will say, ‘All praise is for Allāh Who has done away with all sorrow for us.’”* (Sūrah Fāṭir, 35:34)³⁴',
                  ],
                },
                {
                  text: '**Remembrance of Allāh (*Dhikr*):** Foremost among the practical spiritual exercises is abundant remembrance, deriving directly from the command of Allāh, Mighty and Majestic:',
                  subItems: [
                    '*“O believers! Always remember Allāh often.”* (Sūrah al-Aḥzāb, 33:41)³⁵',
                  ],
                },
                {
                  text: '**Loyal Devotion and Closeness to Allāh (*Wilāyah*):** The true meaning of *wilāyah*—namely, loyalty and nearness to Allāh through faith and acts of obedience—is established in His saying:',
                  subItems: [
                    '*“There will certainly be no fear for the close servants of Allāh, nor will they grieve—those who believed and were fearing Allāh.”* (Sūrah Yūnus, 10:62–63)³⁶',
                  ],
                },
                {
                  text: '**Supplication (*Duʿāʾ*):** Supplication—a central practical devotion possessing its own legislated etiquettes—rests upon numerous Qurʾānic evidences, such as His sayings:',
                  subItems: [
                    '*“Your Lord has proclaimed, ‘Call upon Me, I will respond to you.’”* (Sūrah Ghāfir, 40:60)³⁷',
                    '*“Or [ask them, O Prophet,] who responds to the distressed when they cry to Him?”* (Sūrah al-Naml, 27:62)³⁸',
                  ],
                },
              ],
            },
            {
              type: 'paragraph',
              text: 'The discussion would indeed become exceedingly lengthy were one to trace every psychological, spiritual, and moral meaning expressed through states and stations back to its textual origin in the Noble Qurʾān. From the foregoing, however, it becomes abundantly clear that the earliest seeds of Islamic *taṣawwuf*—considered properly as a science of stations and states, or in other words, a science of human ethics, inward purification, and righteous conduct—are firmly present in the Noble Qurʾān. Thus, ***taṣawwuf*, in its earliest and authentic origin, derives directly from the Book of Allāh.**',
            },
          ],
        },
      ],
    },
    {
      id: 'chapter-3',
      roman: 'Chapter III',
      title: 'The Prophetic Sunnah as the Practical Blueprint of *Tazkiyah* and *Iḥsān*',
      subchapters: [
        {
          id: 'subchapter-3-1',
          number: '3.1',
          title: 'The Ten Foundational Prophetic Narrations of Spiritual Purification',
          blocks: [
            {
              type: 'paragraph',
              text: 'Knowing from the established classical definition that authentic *taṣawwuf* is the science of spiritual purification (*tazkiyah*), *iḥsān*, sincerity (*ikhlāṣ*), remembrance of Allāh (*dhikr*), purification of the heart, constant watchfulness (*murāqabah*), and striving for nearness to Allāh—or, as Shaykh al-Islām Ibn Taymiyyah succinctly defined it, that the *Ṣūfī* *“is, in reality, a type of the truthful ones (ṣiddīqīn): he is the truthful one distinguished by asceticism (zuhd) and worship according to the manner in which they strove”*³⁹—one finds within the authentic Sunnah of the Prophet Muḥammad (ﷺ) tens, if not hundreds, of *aḥādīth* laying down the foundations of this discipline. Among the foremost of these narrations are the following ten:',
            },
            {
              type: 'ordered-narrations',
              items: [
                {
                  number: 1,
                  heading: '**The *Ḥadīth* of Jibrīl—*Iḥsān* (The Foundation of *Taṣawwuf*):**',
                  intro:
                    'ʿUmar ibn al-Khaṭṭāb (*raḍiyallāhu ʿanhu*) narrated that Jibrīl (*ʿalayhi al-salām*) asked the Prophet (ﷺ): *“Inform me about Iḥsān.”* The Prophet (ﷺ) replied:',
                  quote:
                    '“It is to worship Allāh as though you see Him, and if you do not see Him, then indeed He sees you.”⁴⁰',
                  commentary:
                    'This narration is regarded by classical scholars as the foundational pillar of the spiritual dimension of Islām, which later came to be organized under the term *taṣawwuf*.',
                },
                {
                  number: 2,
                  heading: '**Allāh Looks at the Heart:**',
                  intro: 'The Prophet (ﷺ) said:',
                  quote:
                    '“Indeed Allāh does not look at your bodies nor your appearances, but He looks at your hearts and your deeds.”⁴¹',
                  commentary:
                    'Authentic *taṣawwuf* centers upon purifying the heart precisely because the Messenger of Allāh (ﷺ) made the heart—coupled with upright deeds—the focus of Allāh’s consideration.',
                },
                {
                  number: 3,
                  heading: '**Purification of the Heart:**',
                  intro: 'The Prophet (ﷺ) said:',
                  quote:
                    '“Indeed, in the body is a piece of flesh. If it is sound, the whole body is sound, and if it is corrupt, the whole body is corrupt. Truly, it is the heart.”⁴²',
                  commentary:
                    'The primary objective of authentic *taṣawwuf* is precisely this: the purification, healing, and rectification of the heart so that outward limbs follow in obedience.',
                },
                {
                  number: 4,
                  heading: '**Excellence (*Iḥsān*) in Everything:**',
                  intro: 'The Prophet (ﷺ) said:',
                  quote: '“Indeed, Allāh has prescribed *iḥsān* (excellence) in everything.”⁴³',
                  commentary:
                    'Authentic spiritual cultivation teaches excellence across every sphere—in acts of worship, in inward states, in character, and in dealings with all of creation.',
                },
                {
                  number: 5,
                  heading: '**Constant Remembrance of Allāh (*Dhikr*):**',
                  intro: 'The Prophet (ﷺ) said:',
                  quote:
                    '“The example of the one who remembers his Lord and the one who does not remember his Lord is like the living and the dead.”⁴⁴',
                  commentary:
                    'Prescribed *dhikr*—anchored in the authentic Prophetic wordings—is one of the central lifeblood practices of genuine spiritual refinement.',
                },
                {
                  number: 6,
                  heading: '**Worship with Perpetual Awareness of Allāh:**',
                  intro: 'The Prophet (ﷺ) advised Muʿādh ibn Jabal (*raḍiyallāhu ʿanhu*):',
                  quote: '“Worship Allāh as though you see Him...”⁴⁵',
                  commentary:
                    'This Prophetic counsel reiterates and reinforces the lived reality of *iḥsān* and *murāqabah* taught in the *Ḥadīth* of Jibrīl.',
                },
                {
                  number: 7,
                  heading: '**Striving Against the Lower Self (*Mujāhadat al-Nafs*):**',
                  intro: 'The Prophet (ﷺ) said:',
                  quote:
                    '“The *mujāhid* is the one who strives against himself in obedience to Allāh.”⁴⁶',
                  commentary:
                    '*Mujāhadat al-nafs*—disciplining the lower ego and restraining its caprices in obedience to divine command—is an indispensable foundational principle of spiritual ascent.',
                },
                {
                  number: 8,
                  heading: '***Zuhd* (Detachment from Worldliness):**',
                  intro: 'The Prophet (ﷺ) said:',
                  quote:
                    '“Be detached from this world, and Allāh will love you. Be detached from what people possess, and people will love you.”⁴⁷',
                  commentary:
                    '*Zuhd* is one of the earliest and most central themes of classical asceticism, rooted directly in Prophetic guidance rather than monastic renunciation of lawful life.',
                },
                {
                  number: 9,
                  heading: '**Constant Repentance (*Tawbah*):**',
                  intro: 'The Prophet (ﷺ) said:',
                  quote:
                    '“By Allāh, I seek Allāh’s forgiveness and repent to Him more than seventy times every day.”⁴⁸',
                  commentary:
                    'Continuous *tawbah* and rigorous self-accountability (*muḥāsabah*) remain permanent themes of upright spiritual traversal.',
                },
                {
                  number: 10,
                  heading: '**Love for Allāh and His Messenger (*Maḥabbah*):**',
                  intro: 'The Prophet (ﷺ) said:',
                  quote:
                    '“Three qualities, whoever possesses them will taste the sweetness of faith: that Allāh and His Messenger are more beloved to him than everything else...”⁴⁹',
                  commentary:
                    '*Maḥabbah* (supreme love of Allāh and His Messenger ﷺ) represents one of the highest stations discussed by the early masters, and it stems directly from the authentic Sunnah.',
                },
              ],
            },
          ],
        },
        {
          id: 'subchapter-3-2',
          number: '3.2',
          title: 'Synthesizing the Prophetic Path and Its Subordination to Sacred Law',
          blocks: [
            {
              type: 'paragraph',
              text: 'When these evidences are brought together, it becomes manifest that the authentic Sunnah itself establishes every core principle that later scholars systematically organized under the discipline of *taṣawwuf*:',
            },
            {
              type: 'list',
              items: [
                { text: '***Iḥsān*** — *Ṣaḥīḥ al-Bukhārī* (50), *Ṣaḥīḥ Muslim* (9)' },
                { text: '**Purification of the heart** — *Ṣaḥīḥ al-Bukhārī* (52), *Ṣaḥīḥ Muslim* (1599)' },
                { text: '**Remembrance (*dhikr*)** — *Ṣaḥīḥ al-Bukhārī* (6407)' },
                { text: '**Striving against the *nafs* (*mujāhadah*)** — *Jāmiʿ al-Tirmidhī* (1621)' },
                { text: '**Detachment (*zuhd*)** — *Sunan Ibn Mājah* (4102)' },
                { text: '**Repentance (*tawbah*)** — *Ṣaḥīḥ al-Bukhārī* (6307)' },
                { text: '**Love of Allāh and His Messenger (ﷺ)** — *Ṣaḥīḥ al-Bukhārī* (16), *Ṣaḥīḥ Muslim* (43)' },
                { text: '***Iḥsān* in all matters** — *Ṣaḥīḥ Muslim* (1955)' },
              ],
            },
            {
              type: 'paragraph',
              text: 'These narrations establish the complete spiritual path taught by the Prophet (ﷺ), and the later term *taṣawwuf*—in its legitimate sense—refers merely to the systematic cultivation of these Prophetic teachings. Nevertheless, because later practices diverged widely, **every particular *ṣūfī* practice, claim, or ritual must be evaluated individually against the Qurʾān and authentic Sunnah.** As **Shaykh ʿAbd al-Qādir al-Jīlānī** (*raḥimahullāh*) affirmed emphatically:',
            },
            {
              type: 'quote',
              paragraphs: [
                '“...Whatever he finds in his heart as a result of that should be in accordance with the due of servitude (*ḥaqq al-ʿubūdiyyah*) and the etiquettes of the *Sharīʿah*. **In summary, there is nothing in the *ṭarīqah* nor in the knowledge of *ḥaqīqah* that contradicts the etiquettes of the *Sharīʿah*.**”⁵⁰',
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'chapter-4',
      roman: 'Chapter IV',
      title: 'The Supremacy of the *Sharīʿah*, the Consensus of the Early Masters, and the Limits of Subjective Experience',
      subchapters: [
        {
          id: 'subchapter-4-1',
          number: '4.1',
          title: 'Revelation as the Sole Criterion Over Spiritual Claims',
          blocks: [
            {
              type: 'paragraph',
              text: 'A foundational and uncompromising principle of *Ahl al-Sunnah wa al-Jamāʿah* is that every spiritual claim, practice, inward experience, and methodology must be weighed upon the scale of the Qurʾān and the Sunnah. **Indeed, the *Sharīʿah* judges spiritual experiences; spiritual experiences do not judge the *Sharīʿah*.** In short, any path that contradicts the *Sharīʿah* is not authentic *taṣawwuf*, regardless of who teaches it or how many followers ascribe to it.',
            },
            {
              type: 'paragraph',
              text: 'Allāh (*Subḥānahu wa Taʿālā*) commands unwavering adherence to His revealed law and forbids following uninformed desires:',
            },
            {
              type: 'scripture',
              arabic:
                'ثُمَّ جَعَلْنَاكَ عَلَىٰ شَرِيعَةٍ مِّنَ الْأَمْرِ فَاتَّبِعْهَا وَلَا تَتَّبِعْ أَهْوَاءَ الَّذِينَ لَا يَعْلَمُونَ',
              translation:
                '*“Then We put you, [O Muḥammad], on an ordained way concerning the matter [of religion]; so follow it and do not follow the inclinations of those who do not know.”*⁵¹',
            },
            {
              type: 'paragraph',
              text: 'And Allāh (*Subḥānahu wa Taʿālā*) establishes the binding mechanism for resolving every disagreement in the religion:',
            },
            {
              type: 'scripture',
              arabic:
                'يَا أَيُّهَا الَّذِينَ آمَنُوا أَطِيعُوا اللَّهَ وَأَطِيعُوا الرَّسُولَ وَأُولِي الْأَمْرِ مِنكُمْ ۖ فَإِن تَنَازَعْتُمْ فِي شَيْءٍ فَرُدُّوهُ إِلَى اللَّهِ وَالرَّسُولِ إِن كُنتُمْ تُؤْمِنُونَ بِاللَّهِ وَالْيَوْمِ الْآخِرِ ۚ ذَٰلِكَ خَيْرٌ وَأَحْسَنُ تَأْوِيلًا',
              translation:
                '*“O believers! Obey Allāh and obey the Messenger and those in authority among you. Should you disagree on anything, then refer it to Allāh and His Messenger, if you [truly] believe in Allāh and the Last Day. This is the best and fairest resolution.”*⁵²',
            },
            {
              type: 'paragraph',
              text: 'Moreover, the Mother of the Believers, ʿĀʾishah (*raḍiyallāhu ʿanhā*), reported that the Messenger of Allāh (ﷺ) established the decisive maxim against every religious innovation:',
            },
            {
              type: 'scripture',
              arabic: 'مَنْ أَحْدَثَ فِي أَمْرِنَا هَذَا مَا لَيْسَ فِيهِ فَهُوَ رَدٌّ',
              translation:
                '*“Whoever innovates into this matter of ours that which does not belong to it, it will be rejected.”*⁵³',
            },
          ],
        },
        {
          id: 'subchapter-4-2',
          number: '4.2',
          title: 'Unanimous Testimonies of the Early Masters Binding the Path to the Book and Sunnah',
          blocks: [
            {
              type: 'paragraph',
              text: 'Nothing illustrates the sharp divide between the upright early ascetics and contemporary deviant *ṣūfism* more vividly than the explicit words of the early masters themselves. Imām Ibn Qayyim al-Jawziyyah (*raḥimahullāh*) preserves a striking sequence of their testimonies in *Madārij al-Sālikīn*:',
            },
            {
              type: 'list',
              items: [
                {
                  text: '**Abū al-Qāsim al-Naṣrābādhī**, the *shaykh* of Khurāsān in his time, said:',
                  quotes: [
                    {
                      text: '“The foundation of *taṣawwuf* is adhering to the Book and the Sunnah, abandoning desires and innovations, venerating the *karāmāt* [also transmitted in *al-Risālah al-Qushayriyyah* as *ḥurumāt*, i.e., sacred sanctities] of the *shaykhs*, recognizing the excuses of creation, regularly maintaining the *awrād* (prescribed litanies of remembrance), and refraining from resorting to concessions (*rukhaṣ*) and [forced] interpretations (*taʾwīlāt*).”⁵⁴',
                    },
                  ],
                },
                {
                  text: '**Abū Bakr al-Ṭamastānī**—one of the senior *shaykhs* of the *Ṣūfī* group—said:',
                  quotes: [
                    {
                      text: '“The path is clear, and the Book and the Sunnah are established before us, and the virtue of the Companions is known, due to their precedence in the *Hijrah* and their companionship. So whoever adheres to the Book and the Sunnah, becomes a stranger to himself and to creation, and migrates with his heart to Allāh—then he is truthful and correct.”⁵⁵',
                    },
                  ],
                },
                {
                  text: '**Abū ʿAmr ibn Nujayd** (*raḥimahullāh*) said:',
                  quotes: [
                    {
                      text: '“Every spiritual state that does not arise from the result of knowledge—its harm upon its possessor is greater than its benefit.”⁵⁵',
                    },
                    {
                      intro: 'And he likewise defined the discipline with remarkable clarity:',
                      text: '“*Taṣawwuf* is patience under the commands and prohibitions.”⁵⁵',
                    },
                  ],
                },
                {
                  text: 'On the same pages, Ibn al-Qayyim cites **Abū Isḥāq al-Raqqī**, a contemporary of al-Junayd (*raḥimahumā Allāh*), who stated: *“The sign of the love of Allāh is preferring His obedience and following His Prophet (ﷺ)”*; **Abū Yaʿqūb al-Nahrajūrī**, who said: *“The best of states is that which accompanies knowledge”*; and the admonition of the early senior masters—attributed to **Sahl ibn ʿAbd Allāh al-Tustarī** (*raḥimahullāh*, d. 283 AH): *“O assembly of Ṣūfīs, do not separate from the black upon the white [i.e., the written texts of the Book and the Sunnah], lest you perish.”*⁵⁶',
                },
              ],
            },
            {
              type: 'paragraph',
              text: 'These statements echo a broad consensus among the earliest respected figures of asceticism. **Abū al-Qāsim al-Junayd ibn Muḥammad** (*raḥimahullāh*, d. 298 AH), renowned as *sayyid al-ṭāʾifah* (the master of the group), declared repeatedly:',
            },
            {
              type: 'quote',
              paragraphs: [
                '“**This knowledge of ours is bound by the Book and the Sunnah**; whoever has not memorized the Qurʾān, written the *ḥadīth*, and gained understanding in jurisprudence (*fiqh*) is not to be followed.”⁵⁷',
              ],
            },
            {
              type: 'paragraph',
              text: 'Likewise, **Abū Sulaymān al-Dārānī** (*raḥimahullāh*, d. 215 AH) stated:',
            },
            {
              type: 'quote',
              paragraphs: [
                '“Indeed, a subtle point from the points of the people may occur in my heart, yet **I do not accept it except with two witnesses: the Book and the Sunnah.**”⁵⁸',
              ],
            },
            {
              type: 'paragraph',
              text: 'And **Sahl ibn ʿAbd Allāh al-Tustarī** (*raḥimahullāh*) left a decisive indictment of every innovated ecstatic ritual:',
            },
            {
              type: 'quote',
              paragraphs: [
                '“**Every ecstasy (*wajd*) to which the Book and the Sunnah do not bear witness is falsehood.** And every deed performed upon innovation is a torment upon the soul, and every deed performed without following [the Prophetic example] is a deception of the soul.”⁵⁹',
              ],
            },
          ],
        },
        {
          id: 'subchapter-4-3',
          number: '4.3',
          title: 'Dreams, Inspirations (*Ilhām*), Miracles (*Karāmāt*), and Unveilings (*Kashf*)',
          blocks: [
            {
              type: 'paragraph',
              text: 'A major gateway through which later deviations infiltrated *taṣawwuf* was the elevation of subjective spiritual phenomena into sources of religious authority. According to *Ahl al-Sunnah wa al-Jamāʿah*, dreams (*ruʾyā*), inspirations (*ilhām*), miracles granted to righteous believers (*karāmāt*), and unveilings (*kashf*) may indeed happen by the decree of Allāh. However, **they are never an independent proof (*ḥujjah*) in the religion, nor may they ever be used as a *ḥujjah* to legislate in the religion.**',
            },
            {
              type: 'paragraph',
              text: 'The religion of Islām was completed and perfected during the lifetime of the Messenger of Allāh (ﷺ), leaving no room for subsequent additions via dreams, unveilings, or mystical claims, as Allāh (*Subḥānahu wa Taʿālā*) proclaimed:',
            },
            {
              type: 'scripture',
              arabic:
                'الْيَوْمَ أَكْمَلْتُ لَكُمْ دِينَكُمْ وَأَتْمَمْتُ عَلَيْكُمْ نِعْمَتِي وَرَضِيتُ لَكُمُ الْإِسْلَامَ دِينًا',
              translation:
                '*“Today I have perfected your faith for you, completed My favor upon you, and chosen Islām as your way.”*⁶⁰',
            },
            {
              type: 'paragraph',
              text: 'Accordingly, the early authorities warned forcefully against being deceived by extraordinary feats divorced from strict adherence to the *Sharīʿah*. It is transmitted from **Abū Yazīd al-Bisṭāmī** that he said: *“Even if you were to look at a man granted extraordinary feats (karāmāt) to the point that he sits cross-legged in the air, **do not be deceived by him until you see how you find him regarding the commands and prohibitions, guarding the limits [of the law], and discharging the Sharīʿah.**”*⁶¹ This mirrors the celebrated admonition transmitted by Yūnus ibn ʿAbd al-Aʿlā from **Imām al-Layth ibn Saʿd** and endorsed by **Imām al-Shāfiʿī** (*raḥimahumā Allāh*): *“If you see a man walking upon water and flying through the air, **do not be deceived by him until you present his affair to the Book and the Sunnah.**”*⁶² For preternatural phenomena can easily arise from satanic states (*aḥwāl shayṭāniyyah*) or sorcery; as **Shaykh al-Islām Ibn Taymiyyah** famously summarized: ***“The greatest karāmah is steadfast adherence to uprightness (luzūm al-istiqāmah).”***⁶³',
            },
          ],
        },
      ],
    },
    {
      id: 'chapter-5',
      roman: 'Chapter V',
      title: '*Wilāyah*, Scholarly Justice, and the Repudiation of Heretical Deviation',
      subchapters: [
        {
          id: 'subchapter-5-1',
          number: '5.1',
          title: 'Linguistic, Legal, and Technical Precision Regarding *al-Walī*, *al-Wālī*, and *al-Wilāyah*',
          blocks: [
            {
              type: 'paragraph',
              text: 'A considerable portion of later *ṣūfī* deviation stems from distorting the Qurʾānic concept of *wilāyah* (closeness and loyalty to Allāh) into a mystical hierarchy of infallible saints who supposedly exercise hidden control over cosmic affairs or intercede independently from the grave. Restoring precision to the classical definitions immediately exposes this corruption. **Al-ʿAllāmah ʿAlī ibn Muḥammad al-Sayyid al-Sharīf al-Jurjānī** (*raḥimahullāh*) defines these terms distinctly in *Muʿjam al-Taʿrīfāt*:',
            },
            {
              type: 'quote',
              paragraphs: [
                '“***Al-Walī* (Saint / Friend of Allāh):** A form on the pattern *faʿīl* with the meaning of the active participle (*fāʿil*), and it is one whose obedience continues successively without disobedience intervening in it; or with the meaning of the passive participle (*mafʿūl*), so it is one upon whom Allāh’s beneficence and favor continue successively.',
                '***Al-Wālī* (Gnostic):** He is the one who knows Allāh and His attributes according to what is enabled for the one who persists in acts of obedience, avoids acts of disobedience, and turns away from indulgence in pleasures and desires.',
                '***Al-Wilāyah* (Guardianship / Authority):** From *al-walī*, which means nearness (*al-qurb*); thus it is a legal kinship resulting from manumission, or from alliance (*muwālāt*).',
                '***Al-Wilāyah* (Sainthood / Guardianship / Authority):** It is the servant’s upholding of the Truth when annihilated from himself; and *wilāyah* in the *Sharīʿah* is the execution of authority over another, whether the other wishes it or refuses.”⁶⁴',
              ],
            },
            {
              type: 'paragraph',
              text: 'In his monumental treatise *al-Furqān bayna Awliyāʾ al-Raḥmān wa Awliyāʾ al-Shayṭān* (“The Criterion Between the Allies of the Most Merciful and the Allies of Satan”), **Shaykh al-Islām Ibn Taymiyyah** (*raḥimahullāh*) anchors this reality squarely in Sūrah Yūnus (10:62–63), establishing that *awliyāʾ Allāh* are neither a secret caste nor an infallible elite; rather, **every pious, God-fearing believer is a *walī* of Allāh** (*kullu muʾmin taqī*) in proportion to his faith and *taqwā*. Furthermore, Ibn Taymiyyah demonstrates that unlike the Prophets (*ʿalayhim al-salām*), **no *walī* is infallible (*maʿṣūm*)**: a *walī* may err in *ijtihād*, remain unaware of certain texts, or fall into sin and repent, and therefore **no statement or practice of any *walī* may ever override the Book and the Sunnah.**⁶⁵ As **al-Ḥasan al-Baṣrī** (*raḥimahullāh*) observed concerning Sūrah Āl ʿImrān (3:31): *“A people claimed that they loved Allāh, so Allāh tested them with this verse: ‘Say, [O Muḥammad], “If you should love Allāh, then follow me, [so] Allāh will love you.”’”*⁶⁵',
            },
          ],
        },
        {
          id: 'subchapter-5-2',
          number: '5.2',
          title: 'Are the *Ṣūfīs* a Monolith of Heretics? Avoiding Both Extremes',
          blocks: [
            {
              type: 'paragraph',
              text: 'Because of the visible innovations of later *ṣūfī* orders, a widespread public misunderstanding assumes that everyone historically termed a *Ṣūfī* was a heretic or innovator; meanwhile, an opposing faction falls into extreme veneration (*ghuluw*), placing them above all creation after the Prophets. **Shaykh al-Islām Ibn Taymiyyah** (*raḥimahullāh*) addresses this exact controversy with exemplary Salafī justice and balance:',
            },
            {
              type: 'quote',
              paragraphs: [
                '“And because of what occurred among many of them of independent striving (*ijtihād*) and disputation therein, people disputed concerning their path. So **one party condemned ‘the *Ṣūfīs* and *taṣawwuf*’** and said that they are innovators, departing from the Sunnah. And there has been transmitted from a group of the *imāms* in that regard well-known statements, and groups among the people of jurisprudence (*fiqh*) and theology (*kalām*) followed them in that.',
                '**Another party went to excess concerning them** and claimed that they are the most excellent of creation and the most complete of them after the prophets. **Both extremes in this matter are blameworthy.**',
                'And **‘the correct view’ (*al-ṣawāb*) is that they are strivers in obedience to Allāh, just as others among the people of obedience to Allāh have striven.** Among them is the foremost, the near [to Allāh] (*al-sābiq al-muqarrab*), according to his striving, and among them is the moderate one (*al-muqtaṣid*), who is among the people of the right hand (*ahl al-yamīn*). And in each of the two categories there is one who strives and errs, and among them is one who sins and then repents, or does not repent.',
                'And among those who ascribe themselves to them is one who wrongs himself and disobeys his Lord.”⁶⁶',
              ],
            },
          ],
        },
        {
          id: 'subchapter-5-3',
          number: '5.3',
          title: 'On Pseudo-*Ṣūfī* Figures, Heretics, and the Expulsion of al-Ḥallāj',
          blocks: [
            {
              type: 'paragraph',
              text: 'Equally vital to historical accuracy is recognizing that when heretical sects and innovators later adopted the cloak of *taṣawwuf*, **the verifying authorities among the early *Ṣūfīs* themselves denounced and expelled them.** **Shaykh al-Islām Ibn Taymiyyah** documents this explicitly:',
            },
            {
              type: 'quote',
              paragraphs: [
                '“Groups from among the people of innovation and heresy (*ahl al-bidaʿ wa al-zandaqah*) have ascribed themselves to them; but **according to the verifying scholars (*al-muḥaqqiqīn*) among the people of *taṣawwuf*, these are not truly of them**—like **al-Ḥallāj**, for example, for **most of the *shaykhs* of the path denounced him and expelled him from the path**, such as **al-Junayd ibn Muḥammad**, the master of the group (*sayyid al-ṭāʾifah*), and others, as Shaykh Abū ʿAbd al-Raḥmān al-Sulamī mentioned in *Ṭabaqāt al-Ṣūfiyyah*, and as the *ḥāfiẓ* Abū Bakr al-Khaṭīb al-Baghdādī mentioned in *Tārīkh Baghdād*.”⁶⁶',
              ],
            },
            {
              type: 'paragraph',
              text: 'This single historical fact dismantles two widespread contemporary errors at once. **First,** it refutes modern orientalists and secularists who portray heretics such as al-Ḥallāj—or later proponents of pantheistic monism (*waḥdat al-wujūd*), incarnationism (*ḥulūl*), and union (*ittiḥād*)—as the authentic representatives of Islamic spirituality. **Second,** it refutes contemporary deviant *ṣūfī* orders that invoke the honorable names of al-Junayd or Shaykh ʿAbd al-Qādir al-Jīlānī while practicing grave-veneration, invoking the dead (*istighāthah*), singing and dancing as worship, and claiming esoteric exemptions from the *Sharīʿah*—practices from which those very *imāms* are entirely free.',
            },
          ],
        },
        {
          id: 'subchapter-5-4',
          number: '5.4',
          title: 'The Clear Criterion of *Ahl al-Sunnah*: What Is Accepted and What Is Rejected',
          blocks: [
            {
              type: 'paragraph',
              text: 'From the totality of the Qurʾānic texts, Prophetic narrations, and classical scholarly statements examined above, the stance of *Ahl al-Sunnah wa al-Jamāʿah* stands out with unmistakable clarity. ***Ahl al-Sunnah* accepts the realities of *taṣawwuf* so long as they remain strictly in line with the *Sharīʿah*, without watering anything down**—specifically in matters such as:',
            },
            {
              type: 'list',
              items: [
                {
                  text: '***Tazkiyah*** (the ongoing purification of the soul from arrogance, envy, ostentation, and worldly attachment);',
                },
                {
                  text: '***Dhikr*** (abundant, prescribed remembrance of Allāh in tongue and heart);',
                },
                {
                  text: '***Ikhlāṣ*** (purifying every act of worship and intention solely for the Face of Allāh);',
                },
                {
                  text: '***Murāqabah* and *Muḥāsabah*** (perpetual watchfulness of Allāh’s sight and disciplined daily self-accountability);',
                },
                {
                  text: '***Zuhd*** (true detachment of the heart from worldliness while fulfilling one’s obligations in the world);',
                },
                {
                  text: '**Following righteous scholars and teachers** who adhere firmly to the Qurʾān, the Sunnah, and the understanding of the *Salaf al-Ṣāliḥ*—alongside all other legislated inward virtues, without diluting or compromising the religion.',
                },
              ],
            },
            {
              type: 'paragraph',
              text: 'Conversely, ***Ahl al-Sunnah wa al-Jamāʿah* unequivocally rejects the following deviations** from being considered any part of authentic *taṣawwuf* or Islām:',
            },
            {
              type: 'list',
              items: [
                {
                  text: '***Shirk* and *Bidʿah*** (associating partners with Allāh—such as supplicating to the dead, seeking rescue at graves, or attributing knowledge of the unseen to created beings—and introducing innovations into worship);',
                },
                {
                  text: '**Religious innovations** (fabricated litanies, musical or dancing rituals passed off as *dhikr*, and man-made devotional methodologies absent from the Prophetic Sunnah);',
                },
                {
                  text: '**Exaggeration (*ghuluw*) regarding saints and *shaykhs*** (elevating them to infallibility, granting them blind obedience over revelation, or venerating their tombs);',
                },
                {
                  text: '**Pseudo-“*Ṣūfī*” scholars and pretenders** who claim affiliation with *taṣawwuf* while in reality being entirely free from its Prophetic essence and uprightness;',
                },
                {
                  text: '**Claims that contradict the Qurʾān and Sunnah** (including pantheistic doctrines of *waḥdat al-wujūd*, *ḥulūl*, or *ittiḥād*, as well as elevating dreams or *kashf* above revealed texts);',
                },
                {
                  text: '**Antinomian claims that *Sharīʿah* obligations are lifted from certain people** (the heretical notion that an “arrived” individual transcends prayer, fasting, or lawful and unlawful boundaries).',
                },
              ],
            },
            {
              type: 'table',
              headers: [
                'Accepted by *Ahl al-Sunnah* (When Bound by the *Sharīʿah*)',
                'Rejected by *Ahl al-Sunnah* (Alien to Authentic *Taṣawwuf*)',
              ],
              rows: [
                ['*Tazkiyah* (purification of the soul)', '*Shirk* and *bidʿah*'],
                ['Prescribed *dhikr* (remembrance of Allāh)', 'Religious innovations and fabricated rituals'],
                [
                  '*Ikhlāṣ* (pure sincerity for Allāh alone)',
                  'Exaggeration (*ghuluw*) regarding saints (*awliyāʾ*) and *shaykhs*',
                ],
                [
                  '*Murāqabah* (watchfulness) and *muḥāsabah* (self-accountability)',
                  'Pseudo-“*Ṣūfī*” scholars and heretics who falsely claim affiliation',
                ],
                [
                  '*Zuhd* (detachment from worldliness) and noble character',
                  'Claims, doctrines, or experiences contradicting the Qurʾān and Sunnah',
                ],
                [
                  'Learning from upright, Sunnah-adhering scholars and teachers—without watering anything down',
                  'Claims that *Sharīʿah* obligations are lifted from certain individuals',
                ],
              ],
            },
          ],
        },
      ],
    },
  ],
  conclusionParagraphs: [
    'When stripped of centuries of philosophical distortion, institutional pretension, and sectarian excess, **authentic *taṣawwuf* is revealed to be nothing foreign to Islām and nothing independent of the *Sharīʿah*.** In its pristine early meaning—prior to the intrusion of *shirk*, *bidʿah*, and heresy—it denoted simply the sincere, disciplined realization of *Tawḥīd*, *iḥsān*, *tazkiyat al-nafs*, *zuhd*, and noble character upon the path of the Prophet (ﷺ) and his Companions (*raḍiyallāhu ʿanhum*). **Whatever conforms to the Noble Qurʾān and the authentic Sunnah is accepted as part of the perfected religion of Allāh; and whatever departs from them—no matter how lofty its claims or how revered its label—is rejected by revelation and disowned by the righteous scholars of *Ahl al-Sunnah wa al-Jamāʿah*.**',
  ],
  endnotes: [
    {
      number: 1,
      text: 'Imām Jalāl al-Dīn al-Suyūṭī, *Muʿjam Maqālīd al-ʿUlūm fī al-Ḥudūd wa al-Rusūm*, p. 81 (p. 210 on shamela.ws; entry no. 1772, *al-Bāb al-Ḥādī wa al-ʿIshrūn fī al-Taṣawwuf*).',
    },
    {
      number: 2,
      text: 'Shaykh ʿAbd al-Qādir al-Jīlānī, *al-Ghunyah li-Ṭālibī Ṭarīq al-Ḥaqq ʿAzza wa Jall*, Vol. 2, p. 272.',
    },
    {
      number: 3,
      text: 'Imām Ibn Qayyim al-Jawziyyah, *Madārij al-Sālikīn fī Manāzil al-Sāʾirīn*, Vol. 2, p. 107. (As documented in the critical footnote, the saying is attributed to Abū Bakr Muḥammad ibn ʿAlī al-Kattānī [d. 328 AH], recorded in *Tārīkh Baghdād*, Vol. 4, p. 127, and *al-Risālah al-Qushayriyyah*, p. 529.)',
    },
    {
      number: 4,
      text: 'Al-Ḥāfiẓ Abū Nuʿaym Aḥmad ibn ʿAbd Allāh al-Iṣfahānī, *Ḥilyat al-Awliyāʾ wa Ṭabaqāt al-Aṣfiyāʾ*, Vol. 1, p. 23.',
    },
    {
      number: 5,
      text: 'Ibid., Vol. 1, p. 23 (transmitted from al-Sarī al-Saqaṭī via ʿAlī ibn Muḥammad al-Miṣrī, alongside preceding early responses on the same page).',
    },
    {
      number: 6,
      text: 'Shaykh al-Islām Aḥmad ibn ʿAbd al-Ḥalīm Ibn Taymiyyah, *Majmūʿ al-Fatāwā*, Vol. 11, pp. 16–17.',
    },
    {
      number: 7,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-Nisāʾ (4:69).',
    },
    {
      number: 8,
      text: 'Ibn Taymiyyah, *Majmūʿ al-Fatāwā*, Vol. 11, p. 17.',
    },
    {
      number: 9,
      text: 'Ibid., Vol. 11, pp. 18–20.',
    },
    {
      number: 10,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-Nisāʾ (4:69–70).',
    },
    {
      number: 11,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-Kahf (18:103–105).',
    },
    {
      number: 12,
      text: 'Abū Nuʿaym al-Iṣfahānī, *Ḥilyat al-Awliyāʾ wa Ṭabaqāt al-Aṣfiyāʾ*, Vol. 8, p. 95 (biography of al-Fuḍayl ibn ʿIyāḍ).',
    },
    {
      number: 13,
      text: 'Al-Jīlānī, *al-Ghunyah li-Ṭālibī Ṭarīq al-Ḥaqq ʿAzza wa Jall*, Vol. 2, p. 277.',
    },
    {
      number: 14,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-ʿAnkabūt (29:69).',
    },
    {
      number: 15,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-Nāziʿāt (79:40).',
    },
    {
      number: 16,
      text: '*Al-Qurʾān al-Karīm*, Sūrah Yūsuf (12:53).',
    },
    {
      number: 17,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-Ḥujurāt (49:13).',
    },
    {
      number: 18,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-Nisāʾ (4:77).',
    },
    {
      number: 19,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-Ḥashr (59:9).',
    },
    {
      number: 20,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-Ṭalāq (65:3).',
    },
    {
      number: 21,
      text: '*Al-Qurʾān al-Karīm*, Sūrah Āl ʿImrān (3:122).',
    },
    {
      number: 22,
      text: '*Al-Qurʾān al-Karīm*, Sūrah Ibrāhīm (14:7).',
    },
    {
      number: 23,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-Naḥl (16:127).',
    },
    {
      number: 24,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-Māʾidah (5:119).',
    },
    {
      number: 25,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-ʿAlaq (96:14).',
    },
    {
      number: 26,
      text: '*Al-Qurʾān al-Karīm*, Sūrah Fāṭir (35:15).',
    },
    {
      number: 27,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-Qaṣaṣ (28:24).',
    },
    {
      number: 28,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-Māʾidah (5:54).',
    },
    {
      number: 29,
      text: '*Al-Qurʾān al-Karīm*, Sūrah Āl ʿImrān (3:31).',
    },
    {
      number: 30,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-Baqarah (2:282).',
    },
    {
      number: 31,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-Kahf (18:65).',
    },
    {
      number: 32,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-Sajdah (32:16).',
    },
    {
      number: 33,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-ʿAnkabūt (29:5).',
    },
    {
      number: 34,
      text: '*Al-Qurʾān al-Karīm*, Sūrah Fāṭir (35:34).',
    },
    {
      number: 35,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-Aḥzāb (33:41).',
    },
    {
      number: 36,
      text: '*Al-Qurʾān al-Karīm*, Sūrah Yūnus (10:62–63).',
    },
    {
      number: 37,
      text: '*Al-Qurʾān al-Karīm*, Sūrah Ghāfir (40:60).',
    },
    {
      number: 38,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-Naml (27:62).',
    },
    {
      number: 39,
      text: 'Ibn Taymiyyah, *Majmūʿ al-Fatāwā*, Vol. 11, p. 17.',
    },
    {
      number: 40,
      text: '*Ṣaḥīḥ al-Bukhārī*, no. 50; *Ṣaḥīḥ Muslim*, no. 9.',
    },
    {
      number: 41,
      text: '*Ṣaḥīḥ Muslim*, no. 2564.',
    },
    {
      number: 42,
      text: '*Ṣaḥīḥ al-Bukhārī*, no. 52; *Ṣaḥīḥ Muslim*, no. 1599.',
    },
    {
      number: 43,
      text: '*Ṣaḥīḥ Muslim*, no. 1955.',
    },
    {
      number: 44,
      text: '*Ṣaḥīḥ al-Bukhārī*, no. 6407.',
    },
    {
      number: 45,
      text: 'Ibn Abī al-Dunyā, *al-Ṣamt*, no. 22; graded *jayyid* by al-Ḥāfiẓ al-Mundhirī in *al-Targhīb wa al-Tarhīb*, Vol. 4, p. 24.',
    },
    {
      number: 46,
      text: '*Jāmiʿ al-Tirmidhī*, no. 1621 (classified *ṣaḥīḥ* by several later *ḥadīth* scholars).',
    },
    {
      number: 47,
      text: '*Sunan Ibn Mājah*, no. 4102 (graded *ḥasan* by a number of scholars).',
    },
    {
      number: 48,
      text: '*Ṣaḥīḥ al-Bukhārī*, no. 6307.',
    },
    {
      number: 49,
      text: '*Ṣaḥīḥ al-Bukhārī*, no. 16; *Ṣaḥīḥ Muslim*, no. 43.',
    },
    {
      number: 50,
      text: 'Al-Jīlānī, *al-Ghunyah li-Ṭālibī Ṭarīq al-Ḥaqq ʿAzza wa Jall*, Vol. 2, p. 302.',
    },
    {
      number: 51,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-Jāthiyah (45:18).',
    },
    {
      number: 52,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-Nisāʾ (4:59).',
    },
    {
      number: 53,
      text: '*Ṣaḥīḥ al-Bukhārī*, no. 2697; *Ṣaḥīḥ Muslim*, no. 1718.',
    },
    {
      number: 54,
      text: 'Ibn Qayyim al-Jawziyyah, *Madārij al-Sālikīn*, Vol. 3, p. 276 (also recorded in *al-Risālah al-Qushayriyyah*, p. 226, and *Ṭabaqāt al-Ṣūfiyyah* of al-Sulamī, p. 488).',
    },
    {
      number: 55,
      text: 'Ibid., Vol. 3, p. 277 (citing Abū Bakr al-Ṭamastānī from *al-Risālah al-Qushayriyyah*, p. 222, *Ṭabaqāt al-Sulamī*, p. 473, and *Ḥilyat al-Awliyāʾ*, 10/382; and Abū ʿAmr ibn Nujayd from *al-Risālah al-Qushayriyyah*, p. 217, and *Ṭabaqāt al-Sulamī*, pp. 454–455).',
    },
    {
      number: 56,
      text: 'Ibid., Vol. 3, pp. 276–277 (citing Abū Isḥāq al-Raqqī, Abū Yaʿqūb al-Nahrajūrī, and Sahl ibn ʿAbd Allāh al-Tustarī from *Tārīkh Dimashq*, 48/253, and *Talbīs Iblīs*, p. 287).',
    },
    {
      number: 57,
      text: 'Abū Nuʿaym al-Iṣfahānī, *Ḥilyat al-Awliyāʾ wa Ṭabaqāt al-Aṣfiyāʾ*, Vol. 10, p. 255; see also Ibn Taymiyyah, *Majmūʿ al-Fatāwā*, Vol. 11, p. 217.',
    },
    {
      number: 58,
      text: 'Ibn Taymiyyah, *al-Furqān bayna Awliyāʾ al-Raḥmān wa Awliyāʾ al-Shayṭān*, in *Majmūʿ al-Fatāwā*, Vol. 11, p. 217.',
    },
    {
      number: 59,
      text: 'Ibn Taymiyyah, *Majmūʿ al-Fatāwā*, Vol. 19, p. 586 (citing Sahl ibn ʿAbd Allāh al-Tustarī).',
    },
    {
      number: 60,
      text: '*Al-Qurʾān al-Karīm*, Sūrah al-Māʾidah (5:3).',
    },
    {
      number: 61,
      text: 'Al-Imām Abū Bakr al-Bayhaqī, *Shuʿab al-Īmān* (transmitted from Abū Yazīd al-Bisṭāmī); see also *al-Risālah al-Qushayriyyah*.',
    },
    {
      number: 62,
      text: 'Imām Ismāʿīl ibn Kathīr, *Tafsīr al-Qurʾān al-ʿAẓīm*, under Sūrah al-Baqarah (2:34), transmitting the statement of Yūnus ibn ʿAbd al-Aʿlā al-Ṣadafī from Imām al-Layth ibn Saʿd and Imām al-Shāfiʿī.',
    },
    {
      number: 63,
      text: 'Shaykh al-Islām Ibn Taymiyyah, *al-Mustadrak ʿalā Majmūʿ al-Fatāwā*, Vol. 1, p. 153.',
    },
    {
      number: 64,
      text: 'Al-ʿAllāmah ʿAlī ibn Muḥammad al-Sayyid al-Sharīf al-Jurjānī, *Muʿjam al-Taʿrīfāt*, p. 213 (entries 1988–1990).',
    },
    {
      number: 65,
      text: 'Ibn Taymiyyah, *al-Furqān bayna Awliyāʾ al-Raḥmān wa Awliyāʾ al-Shayṭān*, in *Majmūʿ al-Fatāwā*, Vol. 11, pp. 156–163, 210–217.',
    },
    {
      number: 66,
      text: 'Ibn Taymiyyah, *Majmūʿ al-Fatāwā*, Vol. 11, pp. 17–18 (citing Shaykh Abū ʿAbd al-Raḥmān al-Sulamī, *Ṭabaqāt al-Ṣūfiyyah*, and al-Ḥāfiẓ Abū Bakr al-Khaṭīb al-Baghdādī, *Tārīkh Baghdād*).',
    },
  ],
};

function stripInlineFormatting(text: string): string {
  return text.replace(/\*+/g, '');
}

function extractBlockPlainText(block: ArticleBlock): string {
  switch (block.type) {
    case 'paragraph':
      return stripInlineFormatting(block.text);
    case 'scripture':
      return `${block.arabic}\n${stripInlineFormatting(block.translation)}`;
    case 'quote':
      return block.paragraphs.map(stripInlineFormatting).join('\n');
    case 'list':
      return block.items
        .map((item) => {
          const parts = [stripInlineFormatting(item.text)];
          if (item.subItems) {
            parts.push(...item.subItems.map(stripInlineFormatting));
          }
          if (item.quotes) {
            parts.push(
              ...item.quotes.map((q) =>
                [q.intro ? stripInlineFormatting(q.intro) : '', stripInlineFormatting(q.text)]
                  .filter(Boolean)
                  .join(' ')
              )
            );
          }
          return parts.join(' ');
        })
        .join('\n');
    case 'ordered-narrations':
      return block.items
        .map((item) =>
          [
            `${item.number}. ${stripInlineFormatting(item.heading)}`,
            stripInlineFormatting(item.intro),
            stripInlineFormatting(item.quote),
            stripInlineFormatting(item.commentary),
          ].join(' ')
        )
        .join('\n');
    case 'table':
      return [
        block.headers.map(stripInlineFormatting).join(' | '),
        ...block.rows.map((row) => row.map(stripInlineFormatting).join(' | ')),
      ].join('\n');
  }
}

export function getStructuredArticlePlainText(article: StructuredArticle): string {
  const sections: string[] = [
    ...article.introParagraphs.map(stripInlineFormatting),
    ...article.chapters.flatMap((ch) => [
      `${ch.roman}: ${stripInlineFormatting(ch.title)}`,
      ...ch.subchapters.flatMap((sub) => [
        `${sub.number} ${stripInlineFormatting(sub.title)}`,
        ...sub.blocks.map(extractBlockPlainText),
      ]),
    ]),
    ...article.conclusionParagraphs.map(stripInlineFormatting),
    ...article.endnotes.map((n) => `${n.number}. ${stripInlineFormatting(n.text)}`),
  ];
  return sections.join('\n\n');
}
