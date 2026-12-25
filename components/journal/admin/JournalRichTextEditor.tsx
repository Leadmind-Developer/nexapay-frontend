
"use client";

import { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import type { Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import { TableKit } from "@tiptap/extension-table";

interface JournalRichTextEditorProps {
  content: string;
  onChange: (html: string) => void;
}

function ToolbarButton({
  editor,
  label,
  active,
  disabled,
  onClick,
}: {
  editor: Editor;
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`rounded-md border px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
        active
          ? "border-[#39358c] bg-[#39358c] text-white"
          : "border-gray-200 text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
      }`}
    >
      {label}
    </button>
  );
}

export default function JournalRichTextEditor({
  content,
  onChange,
}: JournalRichTextEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,

    extensions: [
      StarterKit.configure({
        link: false,
        underline: false,
      }),

      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
      }),

      Underline,

      TableKit.configure({
        table: {
          resizable: true,
          HTMLAttributes: {
            class: "journal-content-table",
          },
        },
      }),
    ],

    content: content || "<p></p>",

    editorProps: {
      attributes: {
        class:
          "journal-editor-content min-h-[420px] px-5 py-4 text-gray-900 outline-none dark:text-gray-100",
        spellcheck: "true",
        "aria-label": "Journal article content",
      },
    },

    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  // Synchronize content when loading an existing article.
  useEffect(() => {
    if (!editor) return;

    const currentContent = editor.getHTML();
    const nextContent = content || "<p></p>";

    if (currentContent !== nextContent) {
      editor.commands.setContent(nextContent, {
        emitUpdate: false,
      });
    }
  }, [editor, content]);

  if (!editor) {
    return (
      <div className="flex min-h-[460px] items-center justify-center rounded-xl border border-gray-200 dark:border-gray-700">
        <p className="text-sm text-gray-500">Loading editor...</p>
      </div>
    );
  }

  const setLink = () => {
    const previousUrl = editor.getAttributes("link").href as
      | string
      | undefined;

    const url = window.prompt(
      "Enter the link URL",
      previousUrl ?? "https://"
    );

    if (url === null) return;

    const trimmedUrl = url.trim();

    if (!trimmedUrl) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }

    try {
      const parsed = new URL(trimmedUrl);

      if (!["http:", "https:", "mailto:"].includes(parsed.protocol)) {
        window.alert("Please enter a valid HTTP, HTTPS or email link.");
        return;
      }

      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: trimmedUrl })
        .run();
    } catch {
      window.alert("Please enter a valid link URL.");
    }
  };

  const insideTable = editor.isActive("table");

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
      <div className="flex flex-wrap gap-2 border-b border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800">
        <ToolbarButton
          editor={editor}
          label="H1"
          active={editor.isActive("heading", { level: 1 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 1 }).run()
          }
        />

        <ToolbarButton
          editor={editor}
          label="H2"
          active={editor.isActive("heading", { level: 2 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
        />

        <ToolbarButton
          editor={editor}
          label="H3"
          active={editor.isActive("heading", { level: 3 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
        />

        <ToolbarButton
          editor={editor}
          label="B"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        />

        <ToolbarButton
          editor={editor}
          label="I"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        />

        <ToolbarButton
          editor={editor}
          label="U"
          active={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        />

        <ToolbarButton
          editor={editor}
          label="Quote"
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        />

        <ToolbarButton
          editor={editor}
          label="Bullet list"
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        />

        <ToolbarButton
          editor={editor}
          label="Numbered list"
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        />

        <ToolbarButton
          editor={editor}
          label="Link"
          active={editor.isActive("link")}
          onClick={setLink}
        />

        <ToolbarButton
          editor={editor}
          label="Unlink"
          disabled={!editor.isActive("link")}
          onClick={() => editor.chain().focus().unsetLink().run()}
        />

        <ToolbarButton
          editor={editor}
          label="Insert table"
          onClick={() =>
            editor
              .chain()
              .focus()
              .insertTable({
                rows: 3,
                cols: 3,
                withHeaderRow: true,
              })
              .run()
          }
        />

        <ToolbarButton
          editor={editor}
          label="Add row"
          disabled={!editor.can().addRowAfter()}
          onClick={() => editor.chain().focus().addRowAfter().run()}
        />

        <ToolbarButton
          editor={editor}
          label="Delete row"
          disabled={!editor.can().deleteRow()}
          onClick={() => editor.chain().focus().deleteRow().run()}
        />

        <ToolbarButton
          editor={editor}
          label="Add column"
          disabled={!editor.can().addColumnAfter()}
          onClick={() => editor.chain().focus().addColumnAfter().run()}
        />

        <ToolbarButton
          editor={editor}
          label="Delete column"
          disabled={!editor.can().deleteColumn()}
          onClick={() => editor.chain().focus().deleteColumn().run()}
        />

        <ToolbarButton
          editor={editor}
          label="Delete table"
          disabled={!insideTable}
          onClick={() => editor.chain().focus().deleteTable().run()}
        />

        <ToolbarButton
          editor={editor}
          label="Undo"
          disabled={!editor.can().undo()}
          onClick={() => editor.chain().focus().undo().run()}
        />

        <ToolbarButton
          editor={editor}
          label="Redo"
          disabled={!editor.can().redo()}
          onClick={() => editor.chain().focus().redo().run()}
        />
      </div>

      <EditorContent editor={editor} />

      <div className="border-t border-gray-200 px-5 py-3 dark:border-gray-700">
        <p className="text-xs text-gray-500">
          Select text to format it. Paste formatted content directly from
          webpages or documents. For tables, place the cursor inside a cell
          before adding or deleting rows and columns. Use Tab to move between
          table cells.
        </p>
      </div>
    </div>
  );
}
