import { useRef, useEffect } from 'react';
import { Bold, Italic, Underline, List, ListOrdered } from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function RichTextEditor({ value, onChange, placeholder, className = '' }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      if (document.activeElement !== editorRef.current) {
        editorRef.current.innerHTML = value;
      }
    }
  }, [value]);

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const execCommand = (command: string, arg?: string) => {
    if (editorRef.current) {
      editorRef.current.focus();
    }
    document.execCommand(command, false, arg);
    handleInput();
  };

  return (
    <div className={`flex flex-col h-full bg-white text-[#292929] ${className}`}>
      <div className="flex items-center gap-1 p-2 border-b border-[#E5E5E5] bg-[#F8F8F8] sticky top-0 z-10 flex-wrap">
        <div className="flex items-center gap-1 border-r border-[#E5E5E5] pr-2 mr-1">
          <select
            onChange={(e) => execCommand('fontName', e.target.value)}
            className="text-xs bg-white border border-[#D8D8D8] rounded-[2px] px-1.5 py-1 text-[#292929] focus:outline-none focus:border-[#222222] cursor-pointer"
            title="Font Family"
            defaultValue="sans-serif"
          >
            <option value="sans-serif">Sans</option>
            <option value="serif">Serif</option>
            <option value="monospace">Mono</option>
          </select>
          <select
            onChange={(e) => execCommand('fontSize', e.target.value)}
            className="text-xs bg-white border border-[#D8D8D8] rounded-[2px] px-1.5 py-1 text-[#292929] focus:outline-none focus:border-[#222222] cursor-pointer"
            title="Font Size"
            defaultValue="3"
          >
            <option value="3">Normal</option>
            <option value="2">Small</option>
            <option value="4">Large</option>
            <option value="5">Huge</option>
          </select>
        </div>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            execCommand('bold');
          }}
          className="p-1.5 text-[#555555] hover:bg-[#EAEAEA] hover:text-[#222222] rounded-[2px] transition-colors cursor-pointer"
          title="Bold"
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            execCommand('italic');
          }}
          className="p-1.5 text-[#555555] hover:bg-[#EAEAEA] hover:text-[#222222] rounded-[2px] transition-colors cursor-pointer"
          title="Italic"
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            execCommand('underline');
          }}
          className="p-1.5 text-[#555555] hover:bg-[#EAEAEA] hover:text-[#222222] rounded-[2px] transition-colors cursor-pointer"
          title="Underline"
        >
          <Underline className="w-4 h-4" />
        </button>
        <div className="w-px h-4 bg-[#D8D8D8] mx-1" />
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            execCommand('insertUnorderedList');
          }}
          className="p-1.5 text-[#555555] hover:bg-[#EAEAEA] hover:text-[#222222] rounded-[2px] transition-colors cursor-pointer"
          title="Bullet Points"
        >
          <List className="w-4 h-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            execCommand('insertOrderedList');
          }}
          className="p-1.5 text-[#555555] hover:bg-[#EAEAEA] hover:text-[#222222] rounded-[2px] transition-colors cursor-pointer"
          title="Numbered List"
        >
          <ListOrdered className="w-4 h-4" />
        </button>
      </div>

      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        onBlur={handleInput}
        className="rich-text-editor note-rich-text flex-1 p-5 focus:outline-none overflow-y-auto font-serif text-base text-[#292929] leading-relaxed min-h-[150px] bg-white selection:bg-[#B2A07A]/25"
        style={{ outline: 'none' }}
        data-placeholder={placeholder}
      />
      <style>{`
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #888888;
          pointer-events: none;
          display: block;
        }
      `}</style>
    </div>
  );
}
