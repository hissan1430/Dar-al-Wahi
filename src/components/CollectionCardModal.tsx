import { useMemo } from 'react';
import { ContentItem } from '../data';
import { contentItemToCardDocument } from '../utils/collectionCardGenerator';
import { getItemPath } from '../utils/slugs';
import { CardExportStudio } from './CardExportStudio';

interface CollectionCardModalProps {
  item: ContentItem;
  isOpen: boolean;
  onClose: () => void;
}

export function CollectionCardModal({ item, isOpen, onClose }: CollectionCardModalProps) {
  const cardDoc = useMemo(() => contentItemToCardDocument(item), [item]);
  const shareUrl = useMemo(() => {
    const path = getItemPath(item);
    return typeof window !== 'undefined' ? `${window.location.origin}${path}` : `https://daralwahi.org${path}`;
  }, [item]);

  const plainTextForCopy = useMemo(() => {
    const translatorLabel =
      item.translator && item.translator !== 'None'
        ? item.translatorName ||
          (item.translator === 'Abu_Mundhir'
            ? 'Abū Mundhir ar-Ruwāndī'
            : 'Abū Ṭalḥah al-ʾAfġhānī')
        : '';

    return [
      item.title,
      '',
      item.arabicText ? `${item.arabicText}\n` : '',
      item.englishText || item.summary || '',
      '',
      item.author || item.speaker ? `Attribution: ${item.author || item.speaker}` : '',
      translatorLabel ? `Translated by: ${translatorLabel}` : '',
      item.citation || item.source ? `Source: ${item.citation || item.source}` : '',
      `— Dār al-Waḥī · ${shareUrl}`,
    ]
      .filter(Boolean)
      .join('\n');
  }, [item, shareUrl]);

  const webSharePayload = useMemo(
    () => ({
      title: item.title,
      text: `${item.title}\n\n${item.englishText || item.summary || ''}${
        item.citation ? `\n\n${item.citation}` : ''
      }`,
      url: shareUrl,
    }),
    [item, shareUrl]
  );

  return (
    <CardExportStudio
      isOpen={isOpen}
      onClose={onClose}
      modalTitle="Export Publication Card"
      modalSubtitle="Atmospheric editorial card · Auto-Height Sheet & Multi-Slide Carousel"
      document={cardDoc}
      filenamePrefix={item.title || 'Dar_al_Wahi_Card'}
      plainTextForCopy={plainTextForCopy}
      webSharePayload={webSharePayload}
    />
  );
}
