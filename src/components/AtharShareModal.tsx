import { useMemo } from 'react';
import { DailyAthar } from '../data/dailyAthar';
import { atharToCardDocument } from '../utils/atharCanvasGenerator';
import { CardExportStudio } from './CardExportStudio';

interface AtharShareModalProps {
  athar: DailyAthar;
  isOpen: boolean;
  onClose: () => void;
}

export function AtharShareModal({ athar, isOpen, onClose }: AtharShareModalProps) {
  const cardDoc = useMemo(() => atharToCardDocument(athar), [athar]);

  const plainTextForCopy = useMemo(() => {
    return [
      athar.arabicText,
      '',
      `“${athar.englishText}”`,
      '',
      `— ${athar.speaker}${athar.speakerTitle ? ` (${athar.speakerTitle})` : ''}`,
      `Reference: ${athar.source}`,
      '',
      'Dār al-Waḥī · daralwahi.org',
    ]
      .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
      .join('\n');
  }, [athar]);

  const webSharePayload = useMemo(
    () => ({
      title: `Āthār from ${athar.speaker}`,
      text: `“${athar.englishText}”\n\n— ${athar.speaker}\n${athar.source}`,
    }),
    [athar]
  );

  return (
    <CardExportStudio
      isOpen={isOpen}
      onClose={onClose}
      modalTitle="Share Athar Card"
      modalSubtitle="Atmospheric editorial card · Auto-Height Sheet & Multi-Slide Carousel"
      document={cardDoc}
      filenamePrefix={`Athar_${athar.speaker}`}
      plainTextForCopy={plainTextForCopy}
      webSharePayload={webSharePayload}
    />
  );
}
