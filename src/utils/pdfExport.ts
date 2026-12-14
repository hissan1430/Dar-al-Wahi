import { sanitizeNoteHtml } from '../hooks/useNotes';

export interface NoteToExport {
  id?: string;
  documentId?: string;
  title: string;
  author: string;
  category: string;
  content: string;
  citation: string;
  lastUpdated: string;
}

function escapeHtml(text: string): string {
  return (text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function exportNotesToPdf(notes: NoteToExport[], filename?: string): Promise<void> {
  if (!notes || notes.length === 0) return;

  const defaultFilename =
    notes.length === 1
      ? `${notes[0].title.replace(/[^a-zA-Z0-9]+/g, '_').substring(0, 34)}_Note.pdf`
      : `Dar_al_Wahi_Study_Booklet_${new Date().toISOString().split('T')[0]}.pdf`;

  const outputName = filename || defaultFilename;

  // Create an off-screen editorial container styled to match Dār al-Waḥī's archival aesthetic
  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.left = '-9999px';
  container.style.top = '0';
  container.style.width = '820px';
  container.style.padding = '52px 56px';
  container.style.backgroundColor = '#ffffff';
  container.style.color = '#222222';
  container.style.fontFamily = '"Gentium Plus", "EB Garamond", Georgia, serif';
  container.style.zIndex = '-9999';

  const notesHtml = notes
    .map((note) => {
      const safeContent = sanitizeNoteHtml(note.content);
      const formattedDate = new Date(note.lastUpdated).toLocaleDateString('en-GB', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });

      return `
    <article style="border-bottom: 1px solid #E5E5E5; padding: 0 0 28px 0; margin-bottom: 28px; page-break-inside: avoid;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 8px;">
        <span style="font-family: 'Source Sans 3', sans-serif; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.12em; color: #8E7B55;">
          ${escapeHtml(note.category || 'Personal Study')}
        </span>
        <span style="font-family: 'Source Sans 3', sans-serif; font-size: 11px; color: #666666;">
          ${escapeHtml(formattedDate)}
        </span>
      </div>

      <h2 style="font-size: 22px; font-weight: 700; margin: 0 0 4px 0; color: #222222; line-height: 1.3;">
        ${escapeHtml(note.title)}
      </h2>
      ${
        note.author
          ? `<p style="font-size: 13px; color: #666666; margin: 0 0 18px 0;">${escapeHtml(note.author)}</p>`
          : '<div style="height: 14px;"></div>'
      }

      <div class="pdf-rich-text" style="font-size: 15px; line-height: 1.75; color: #292929; margin-bottom: 16px;">
        ${safeContent}
      </div>

      ${
        note.citation
          ? `<div style="font-size: 12px; color: #666666; font-style: italic; padding-top: 8px;">
              Reference: ${escapeHtml(note.citation)}
            </div>`
          : ''
      }
    </article>
  `;
    })
    .join('');

  container.innerHTML = `
    <header style="border-bottom: 2px solid #222222; padding-bottom: 18px; margin-bottom: 32px;">
      <div style="display: flex; justify-content: space-between; align-items: flex-end;">
        <div>
          <p style="font-family: 'Source Sans 3', sans-serif; font-size: 10px; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: #8E7B55; margin: 0 0 6px 0;">
            Personal Study Booklet
          </p>
          <h1 style="font-size: 28px; font-weight: 700; margin: 0 0 4px 0; color: #222222;">
            Dār al-Waḥī
          </h1>
          <p style="font-family: 'Source Sans 3', sans-serif; font-size: 13px; color: #666666; margin: 0;">
            ${notes.length} ${notes.length === 1 ? 'Study Note' : 'Study Notes'} Compiled
          </p>
        </div>
        <div style="text-align: right; font-family: 'Source Sans 3', sans-serif; font-size: 12px; color: #666666;">
          ${escapeHtml(
            new Date().toLocaleDateString('en-GB', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })
          )}
        </div>
      </div>
    </header>

    <div>
      ${notesHtml}
    </div>

    <footer style="margin-top: 28px; text-align: center; font-family: 'Source Sans 3', sans-serif; font-size: 11px; color: #888888; padding-top: 12px;">
      Dār al-Waḥī Digital Archive · daralwahi.org
    </footer>

    <style>
      .pdf-rich-text h2, .pdf-rich-text h3 {
        font-size: 17px !important;
        font-weight: 700 !important;
        color: #222222 !important;
        margin: 14px 0 6px 0 !important;
      }
      .pdf-rich-text blockquote {
        margin: 12px 0 !important;
        padding: 10px 16px !important;
        border-top: 1px solid #E5E5E5 !important;
        border-bottom: 1px solid #E5E5E5 !important;
        background: #F8F8F8 !important;
        font-style: italic !important;
        color: #333333 !important;
      }
      .pdf-rich-text [dir="rtl"], .pdf-rich-text .arabic-note-block {
        direction: rtl !important;
        text-align: right !important;
        font-family: "Amiri", "Noto Naskh Arabic", serif !important;
        font-size: 19px !important;
        line-height: 2 !important;
      }
      .pdf-rich-text ul {
        list-style-type: disc !important;
        padding-left: 26px !important;
        margin: 10px 0 !important;
      }
      .pdf-rich-text ol {
        list-style-type: decimal !important;
        padding-left: 26px !important;
        margin: 10px 0 !important;
      }
      .pdf-rich-text li {
        display: list-item !important;
        margin-bottom: 6px !important;
      }
      .pdf-rich-text p {
        margin-bottom: 10px !important;
      }
      .pdf-rich-text strong, .pdf-rich-text b {
        font-weight: 700 !important;
      }
      .pdf-rich-text em, .pdf-rich-text i {
        font-style: italic !important;
      }
      .pdf-rich-text u {
        text-decoration: underline !important;
      }
    </style>
  `;

  document.body.appendChild(container);

  try {
    const html2canvasUrl = 'https://esm.sh/html2canvas@1.4.1';
    const jspdfUrl = 'https://esm.sh/jspdf@2.5.2';
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
      import(/* @vite-ignore */ html2canvasUrl),
      import(/* @vite-ignore */ jspdfUrl),
    ]);

    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
    });

    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    const imgWidth = pdfWidth;
    const imgHeight = (canvas.height * pdfWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    const imgData = canvas.toDataURL('image/jpeg', 0.95);

    pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
    heightLeft -= pdfHeight;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;
    }

    pdf.save(outputName);
  } catch (err) {
    console.error('HTML2Canvas/jsPDF export error, falling back to browser print', err);
    window.print();
  } finally {
    if (document.body.contains(container)) {
      document.body.removeChild(container);
    }
  }
}
