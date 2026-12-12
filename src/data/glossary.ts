import { GlossaryTerm } from '../types/glossary';
import { GLOSSARY_PART_1 } from './glossaryPart1';
import { GLOSSARY_PART_2 } from './glossaryPart2';

/**
 * Comprehensive Classical Glossary of Terms
 * Covers ʿAqīdah, Ḥadīth & ʿIlal, Sects & Groups, Manhaj, Uṣūl al-Fiqh,
 * Fiqh & ʿIbādāt, Tafsīr & Qurʾānic Sciences, Heart-Softeners, and General terms.
 */
export const DEFAULT_GLOSSARY_TERMS: GlossaryTerm[] = [
  ...GLOSSARY_PART_1,
  ...GLOSSARY_PART_2,
];
