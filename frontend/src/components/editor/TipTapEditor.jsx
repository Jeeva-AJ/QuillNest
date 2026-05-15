import { useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import CharacterCount from '@tiptap/extension-character-count';

const ToolbarBtn = ({ onClick, active, title, children }) => (
  <button
    type="button"
    onMouseDown={e => { e.preventDefault(); onClick(); }}
    title={title}
    style={{
      padding: '5px 9px', borderRadius: 6, border: 'none', cursor: 'pointer',
      background: active ? '#DBEAFE' : 'transparent',
      color: active ? '#2563EB' : '#475569',
      fontSize: 13, fontWeight: 600, lineHeight: 1,
      transition: 'all 0.1s',
    }}
  >
    {children}
  </button>
);

const Divider = () => (
  <div style={{ width: 1, height: 20, background: '#E2E8F0', margin: '0 4px' }} />
);

export default function TipTapEditor({ content, onChange, readOnly = false, placeholder = 'Start writing…' }) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ codeBlock: false }),
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Link.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder }),
      CharacterCount,
    ],
    content: content || '',
    editable: !readOnly,
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML());
    },
  });

  // Sync external content changes (e.g., version restore)
  useEffect(() => {
    if (editor && content !== undefined && editor.getHTML() !== content) {
      editor.commands.setContent(content || '', false);
    }
  }, [content, editor]);

  // Sync readOnly changes
  useEffect(() => {
    if (editor) editor.setEditable(!readOnly);
  }, [readOnly, editor]);

  if (!editor) return null;

  const btn = (label, action, active, title) => (
    <ToolbarBtn key={label} onClick={action} active={active} title={title || label}>
      {label}
    </ToolbarBtn>
  );

  return (
    <div style={{
      border: '1.5px solid #E2E8F0', borderRadius: 12, overflow: 'hidden',
      background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    }}>
      {/* Toolbar */}
      {!readOnly && (
        <div style={{
          display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2,
          padding: '8px 12px', borderBottom: '1px solid #E2E8F0', background: '#F8FAFC',
        }}>
          {/* Headings */}
          {btn('H1', () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
            editor.isActive('heading', { level: 1 }))}
          {btn('H2', () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
            editor.isActive('heading', { level: 2 }))}
          {btn('H3', () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
            editor.isActive('heading', { level: 3 }))}

          <Divider />

          {/* Inline formats */}
          {btn('B', () => editor.chain().focus().toggleBold().run(), editor.isActive('bold'), 'Bold')}
          {btn('I', () => editor.chain().focus().toggleItalic().run(), editor.isActive('italic'), 'Italic')}
          {btn('U', () => editor.chain().focus().toggleUnderline().run(), editor.isActive('underline'), 'Underline')}
          {btn('S', () => editor.chain().focus().toggleStrike().run(), editor.isActive('strike'), 'Strikethrough')}

          <Divider />

          {/* Lists */}
          {btn('• List', () => editor.chain().focus().toggleBulletList().run(), editor.isActive('bulletList'), 'Bullet List')}
          {btn('1. List', () => editor.chain().focus().toggleOrderedList().run(), editor.isActive('orderedList'), 'Ordered List')}

          <Divider />

          {/* Alignment */}
          {btn('≡L', () => editor.chain().focus().setTextAlign('left').run(), editor.isActive({ textAlign: 'left' }), 'Align Left')}
          {btn('≡C', () => editor.chain().focus().setTextAlign('center').run(), editor.isActive({ textAlign: 'center' }), 'Align Center')}
          {btn('≡R', () => editor.chain().focus().setTextAlign('right').run(), editor.isActive({ textAlign: 'right' }), 'Align Right')}

          <Divider />

          {/* Blocks */}
          {btn('" "', () => editor.chain().focus().toggleBlockquote().run(), editor.isActive('blockquote'), 'Blockquote')}
          {btn('Undo', () => editor.chain().focus().undo().run(), false, 'Undo')}
          {btn('Redo', () => editor.chain().focus().redo().run(), false, 'Redo')}

          {/* Word count */}
          <span style={{ marginLeft: 'auto', fontSize: 12, color: '#94A3B8', fontWeight: 500, whiteSpace: 'nowrap' }}>
            {editor.storage.characterCount.words()} words
          </span>
        </div>
      )}

      {/* Editor area */}
      <EditorContent
        editor={editor}
        style={{ minHeight: 520, cursor: 'text' }}
      />

      <style>{`
        .ProseMirror {
          padding: 28px 36px;
          min-height: 520px;
          outline: none;
          font-family: Georgia, 'Times New Roman', serif;
          font-size: 16px;
          line-height: 1.9;
          color: #1E293B;
        }
        .ProseMirror p { margin-bottom: 1.1em; }
        .ProseMirror h1 { font-size: 28px; font-weight: 800; margin: 1.6em 0 0.5em; }
        .ProseMirror h2 { font-size: 22px; font-weight: 700; margin: 1.4em 0 0.4em; }
        .ProseMirror h3 { font-size: 18px; font-weight: 600; margin: 1.2em 0 0.4em; }
        .ProseMirror ul, .ProseMirror ol { padding-left: 24px; margin-bottom: 1em; }
        .ProseMirror li { margin-bottom: 0.3em; }
        .ProseMirror blockquote {
          border-left: 4px solid #2563EB;
          margin: 1.2em 0; padding: 8px 20px;
          background: #EFF6FF; border-radius: 0 8px 8px 0;
          color: #1D4ED8; font-style: italic;
        }
        .ProseMirror code { background: #F1F5F9; padding: 2px 6px; border-radius: 4px; font-size: 14px; }
        .ProseMirror p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left; color: #CBD5E1; pointer-events: none; height: 0;
          font-family: 'Inter', sans-serif; font-style: normal;
        }
        .ProseMirror:focus { outline: none; }
      `}</style>
    </div>
  );
}
