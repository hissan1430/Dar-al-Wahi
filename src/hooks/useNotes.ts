import { useState, useEffect } from 'react';

export interface Note {
  documentId: string;
  content: string;
  lastUpdated: string;
}

export function useAllNotes() {
  const [notes, setNotes] = useState<Note[]>([]);

  useEffect(() => {
    const loadNotes = () => {
      try {
        const savedNotes = localStorage.getItem('dar_al_wahi_notes');
        if (savedNotes) {
          setNotes(JSON.parse(savedNotes) as Note[]);
        }
      } catch (e) {
        console.error('Failed to parse notes', e);
      }
    };
    loadNotes();
    window.addEventListener('storage', loadNotes);
    return () => window.removeEventListener('storage', loadNotes);
  }, []);

  const deleteNote = (documentId: string) => {
    try {
      const savedNotes = localStorage.getItem('dar_al_wahi_notes');
      if (savedNotes) {
        let parsed = JSON.parse(savedNotes) as Note[];
        parsed = parsed.filter(n => n.documentId !== documentId);
        localStorage.setItem('dar_al_wahi_notes', JSON.stringify(parsed));
        setNotes(parsed);
      }
    } catch {
      // ignore storage errors
    }
  };

  return { notes, deleteNote };
}

export function useNotes(documentId: string) {
  const [noteContent, setNoteContent] = useState<string>('');
  
  useEffect(() => {
    try {
      const savedNotes = localStorage.getItem('dar_al_wahi_notes');
      if (savedNotes) {
        const parsed = JSON.parse(savedNotes) as Note[];
        const docNote = parsed.find(n => n.documentId === documentId);
        setNoteContent(docNote ? docNote.content : '');
      } else {
        setNoteContent('');
      }
    } catch (e) {
      console.error('Failed to parse notes from local storage', e);
      setNoteContent('');
    }
  }, [documentId]);

  const saveNote = (content: string) => {
    setNoteContent(content);

    try {
      const savedNotes = localStorage.getItem('dar_al_wahi_notes');
      let parsed: Note[] = [];
      if (savedNotes) {
        parsed = JSON.parse(savedNotes);
      }

      const existingIdx = parsed.findIndex(n => n.documentId === documentId);
      if (existingIdx !== -1) {
        parsed[existingIdx].content = content;
        parsed[existingIdx].lastUpdated = new Date().toISOString();
      } else {
        parsed.push({
          documentId,
          content,
          lastUpdated: new Date().toISOString()
        });
      }

      localStorage.setItem('dar_al_wahi_notes', JSON.stringify(parsed));
    } catch {
      // ignore storage errors
    }
  };

  return {
    noteContent,
    saveNote
  };
}
