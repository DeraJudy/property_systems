"use client";

import { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";

import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Undo2,
  Redo2,
} from "lucide-react";

export default function RichTextEditor({
  value = "",
  onChange,
  placeholder = "Start typing...",
  disabled = false,
}) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [2, 3],
        },
      }),

      Placeholder.configure({
        placeholder,
      }),
    ],

    content: value || "<p></p>",

    immediatelyRender: false,

    editable: !disabled,

    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  useEffect(() => {
  if (!editor) return;

  editor.setEditable(!disabled);
}, [editor, disabled]);


  return (
    <div className="w-full overflow-hidden rounded-md border border-gray-300 bg-[#f0eeee]">
      
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-gray-300 bg-white p-2">

        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          className="rounded px-2 py-1 text-xs font-semibold text-gray-600 hover:bg-gray-100"
        >
          H2
        </button>

        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
          className="rounded px-2 py-1 text-xs font-semibold text-gray-600 hover:bg-gray-100"
        >
          H3
        </button>

        <div className="mx-1 h-5 w-px bg-gray-300" />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className="rounded p-1.5 text-gray-600 hover:bg-gray-100"
        >
          <Bold className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className="rounded p-1.5 text-gray-600 hover:bg-gray-100"
        >
          <Italic className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className="rounded p-1.5 text-gray-600 hover:bg-gray-100"
        >
          <Underline className="h-4 w-4" />
        </button>

        <div className="mx-1 h-5 w-px bg-gray-300" />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className="rounded p-1.5 text-gray-600 hover:bg-gray-100"
        >
          <List className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className="rounded p-1.5 text-gray-600 hover:bg-gray-100"
        >
          <ListOrdered className="h-4 w-4" />
        </button>

        <div className="mx-1 h-5 w-px bg-gray-300" />

        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          className="rounded p-1.5 text-gray-600 hover:bg-gray-100"
        >
          <Undo2 className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          className="rounded p-1.5 text-gray-600 hover:bg-gray-100"
        >
          <Redo2 className="h-4 w-4" />
        </button>
      </div>

      {/* Editor */}
      <EditorContent
        editor={editor}
        className="rich-text-editor min-h-30"
      />
    </div>
  );
}