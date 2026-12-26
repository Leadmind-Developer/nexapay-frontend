
"use client";

import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";

import { JournalAdminAPI } from "@/lib/journal/admin-api";

interface JournalRichTextEditorProps {
  content: string;
  onChange: (html: string) => void;
}

type EditorMode = "visual" | "code";

interface ContentStats {
  words: number;
  characters: number;
  readingMinutes: number;
}

function getReadableTextFromHtml(html: string): string {
  const blockTags =
    /<\/?(?:address|article|aside|blockquote|br|caption|dd|div|dl|dt|figcaption|figure|footer|h[1-6]|header|hr|li|main|ol|p|section|table|tbody|td|tfoot|th|thead|tr|ul)\b[^>]*>/gi;

  const withoutNonTextContent = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");

  const text = withoutNonTextContent
    .replace(blockTags, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, code) => {
      if (code[0] === "#") {
        const isHex = code[1]?.toLowerCase() === "x";
        const number = Number.parseInt(
          code.slice(isHex ? 2 : 1),
          isHex ? 16 : 10
        );

        if (
          Number.isInteger(number) &&
          number >= 0 &&
          number <= 0x10ffff
        ) {
          return String.fromCodePoint(number);
        }

        return " ";
      }

      const entities: Record<string, string> = {
        amp: "&",
        apos: "'",
        gt: ">",
        lt: "<",
        nbsp: " ",
        quot: '"',
        ndash: "–",
        mdash: "—",
        hellip: "…",
      };

      return entities[code.toLowerCase()] ?? `&${code};`;
    });

  return text.replace(/\u00a0/g, " ");
}

function getContentStats(text: string): ContentStats {
  const normalizedText = text.replace(/\s+/g, " ").trim();

  const words = normalizedText
    ? normalizedText.split(" ").length
    : 0;

  return {
    words,
    characters: normalizedText.length,
    readingMinutes: words > 0 ? Math.max(1, Math.ceil(words / 200)) : 0,
  };
}

function removeEmptyHeadings(html: string): string {
  if (typeof window === "undefined") return html;

  const document = new DOMParser().parseFromString(html, "text/html");

  document.querySelectorAll("h1, h2, h3, h4, h5, h6").forEach((heading) => {
    const text = (heading.textContent ?? "")
      .replace(/\u00a0/g, " ")
      .trim();

    if (!text && !heading.querySelector("img")) {
      heading.remove();
    }
  });

  return document.body.innerHTML;
}

function ToolbarButton({
  label,
  active,
  disabled,
  onClick,
}: {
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
  const [mode, setMode] = useState<EditorMode>("visual");
  const [sourceHtml, setSourceHtml] = useState(content || "<p></p>");
  const [contentStats, setContentStats] = useState<ContentStats>(() =>
  getContentStats(getReadableTextFromHtml(content || "<p></p>"))
);
  const [uploadingInlineImage, setUploadingInlineImage] = useState(false);

  const imageInputRef = useRef<HTMLInputElement>(null);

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

      Image.configure({
        inline: false,
        allowBase64: false,
      }),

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
      const html = editor.getHTML();

      setContentStats(
        getContentStats(editor.getText({ blockSeparator: " " }))
     );

  onChange(html);
},
  });

  // Synchronize externally loaded content without overwriting Code mode edits.
  useEffect(() => {
  if (!editor || mode === "code") return;

  const nextContent = content || "<p></p>";

  if (editor.getHTML() !== nextContent) {
    editor.commands.setContent(nextContent, {
      emitUpdate: false,
    });
  }
}, [editor, content, mode]);

 useEffect(() => {
  if (mode === "code") {
    const nextContent = content || "<p></p>";

    setSourceHtml(nextContent);
    setContentStats(
      getContentStats(getReadableTextFromHtml(nextContent))
    );
  }
}, [content, mode]);

  if (!editor) {
    return (
      <div className="flex min-h-[460px] items-center justify-center rounded-xl border border-gray-200 dark:border-gray-700">
        <p className="text-sm text-gray-500">Loading editor...</p>
      </div>
    );
  }

  function switchToCode() {
  const html = editor!.getHTML();

  setSourceHtml(html);
  setContentStats(
    getContentStats(editor!.getText({ blockSeparator: " " }))
  );

  setMode("code");
}

function switchToVisual() {
  const cleanedHtml = removeEmptyHeadings(sourceHtml);

  editor!.commands.setContent(cleanedHtml, {
    emitUpdate: false,
  });

  const normalizedHtml = editor!.getHTML();

  setSourceHtml(normalizedHtml);
  setContentStats(
    getContentStats(editor!.getText({ blockSeparator: " " }))
  );

  onChange(normalizedHtml);
  setMode("visual");
}

function updateSource(value: string) {
  setSourceHtml(value);

  setContentStats(
    getContentStats(getReadableTextFromHtml(value))
  );

  onChange(value);
}

  function setLink() {
    const previousUrl = editor!.getAttributes("link").href as
      | string
      | undefined;

    const url = window.prompt(
      "Enter the link URL",
      previousUrl ?? "https://"
    );

    if (url === null) return;

    const trimmedUrl = url.trim();

    if (!trimmedUrl) {
      editor!
        .chain()
        .focus()
        .extendMarkRange("link")
        .unsetLink()
        .run();
      return;
    }

    try {
      const parsed = new URL(trimmedUrl);

      if (!["http:", "https:", "mailto:"].includes(parsed.protocol)) {
        window.alert("Please enter a valid HTTP, HTTPS or email link.");
        return;
      }

      editor!
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: trimmedUrl })
        .run();
    } catch {
      window.alert("Please enter a valid link URL.");
    }
  }

  async function handleInlineImageUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const input = event.currentTarget;
    const file = input.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      window.alert("Please select a JPEG, PNG or WebP image.");
      input.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      window.alert("Image must not exceed 5 MB.");
      input.value = "";
      return;
    }

    setUploadingInlineImage(true);

    try {
      const response = await JournalAdminAPI.uploadImage(file);
      const imageUrl = response.data.image.url;

      const altText = window.prompt(
        "Enter descriptive alt text for this image:",
        file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ")
      );

      if (altText === null) return;

      const caption = window.prompt(
        "Enter an optional image caption. Leave blank for no caption:",
        ""
      );

      if (caption === null) return;

      const chain = editor!.chain().focus().insertContent({
        type: "image",
        attrs: {
          src: imageUrl,
          alt: altText.trim(),
          title: altText.trim() || null,
        },
      });

      if (caption.trim()) {
        chain.insertContent({
          type: "paragraph",
          content: [
            {
              type: "text",
              text: caption.trim(),
              marks: [{ type: "italic" }],
            },
          ],
        });
      }

      chain.run();
    } catch (error) {
      console.error("Inline Journal image upload failed:", error);
      window.alert("Image upload failed. Please try again.");
    } finally {
      setUploadingInlineImage(false);
      input.value = "";
    }
  }

  const insideTable = editor.isActive("table");

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800">
        <div className="flex flex-wrap gap-2">
          <ToolbarButton
            label="Visual"
            active={mode === "visual"}
            onClick={() => {
              if (mode === "code") switchToVisual();
            }}
          />

          <ToolbarButton
            label="Code"
            active={mode === "code"}
            onClick={() => {
              if (mode === "visual") switchToCode();
            }}
          />
        </div>

        <span className="text-xs text-gray-500">
          {mode === "visual" ? "Visual editor" : "HTML source editor"}
        </span>
      </div>

      {mode === "visual" ? (
        <>
          <div className="flex flex-wrap gap-2 border-b border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-900">
            <ToolbarButton
              label="H1"
              active={editor.isActive("heading", { level: 1 })}
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 1 }).run()
              }
            />

            <ToolbarButton
              label="H2"
              active={editor.isActive("heading", { level: 2 })}
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 2 }).run()
              }
            />

            <ToolbarButton
              label="H3"
              active={editor.isActive("heading", { level: 3 })}
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 3 }).run()
              }
            />

            <ToolbarButton
              label="H4"
              active={editor.isActive("heading", { level: 4 })}
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 4 }).run()
              }
            />

            <ToolbarButton
              label="H5"
              active={editor.isActive("heading", { level: 5 })}
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 5 }).run()
              }
            />

            <ToolbarButton
              label="H6"
              active={editor.isActive("heading", { level: 6 })}
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 6 }).run()
              }
            />

            <ToolbarButton
              label="B"
              active={editor.isActive("bold")}
              onClick={() => editor.chain().focus().toggleBold().run()}
            />

            <ToolbarButton
              label="I"
              active={editor.isActive("italic")}
              onClick={() => editor.chain().focus().toggleItalic().run()}
            />

            <ToolbarButton
              label="U"
              active={editor.isActive("underline")}
              onClick={() => editor.chain().focus().toggleUnderline().run()}
            />

            <ToolbarButton
              label="Quote"
              active={editor.isActive("blockquote")}
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
            />

            <ToolbarButton
              label="Bullet list"
              active={editor.isActive("bulletList")}
              onClick={() => editor.chain().focus().toggleBulletList().run()}
            />

            <ToolbarButton
              label="Numbered list"
              active={editor.isActive("orderedList")}
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
            />

            <ToolbarButton
              label="Link"
              active={editor.isActive("link")}
              onClick={setLink}
            />

            <ToolbarButton
              label="Unlink"
              disabled={!editor.isActive("link")}
              onClick={() => editor.chain().focus().unsetLink().run()}
            />

            <ToolbarButton
              label={uploadingInlineImage ? "Uploading..." : "Insert image"}
              disabled={uploadingInlineImage}
              onClick={() => imageInputRef.current?.click()}
            />

            <input
              ref={imageInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleInlineImageUpload}
            />

            <ToolbarButton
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
              label="Add row"
              disabled={!editor.can().addRowAfter()}
              onClick={() => editor.chain().focus().addRowAfter().run()}
            />

            <ToolbarButton
              label="Delete row"
              disabled={!editor.can().deleteRow()}
              onClick={() => editor.chain().focus().deleteRow().run()}
            />

            <ToolbarButton
              label="Add column"
              disabled={!editor.can().addColumnAfter()}
              onClick={() => editor.chain().focus().addColumnAfter().run()}
            />

            <ToolbarButton
              label="Delete column"
              disabled={!editor.can().deleteColumn()}
              onClick={() => editor.chain().focus().deleteColumn().run()}
            />

            <ToolbarButton
              label="Delete table"
              disabled={!insideTable}
              onClick={() => editor.chain().focus().deleteTable().run()}
            />

            <ToolbarButton
              label="Undo"
              disabled={!editor.can().undo()}
              onClick={() => editor.chain().focus().undo().run()}
            />

            <ToolbarButton
              label="Redo"
              disabled={!editor.can().redo()}
              onClick={() => editor.chain().focus().redo().run()}
            />
          </div>

          <EditorContent editor={editor} />
        </>
      ) : (
        <div className="p-3">
          <textarea
            aria-label="Journal article HTML source"
            spellCheck={false}
            value={sourceHtml}
            onChange={(event) => updateSource(event.target.value)}
            className="min-h-[520px] w-full resize-y rounded-lg border border-gray-200 bg-[#17172b] p-4 font-mono text-sm leading-6 text-green-300 outline-none focus:border-[#39358c] dark:border-gray-700"
            placeholder="<p>Write your article HTML here...</p>"
          />

          <p className="mt-2 text-xs text-gray-500">
            Edit the article HTML directly. Switch to Visual to parse and
            preview your changes. Unsupported or unsafe HTML is subject to
            the Journal sanitization rules when saved.
          </p>
        </div>
      )}

      <div className="grid grid-cols-3 gap-3 border-t border-gray-200 bg-gray-50 px-5 py-4 dark:border-gray-700 dark:bg-gray-800">
  <div>
    <p className="text-xs text-gray-500 dark:text-gray-400">
      Word count
    </p>
    <p className="mt-1 text-lg font-bold text-gray-900 dark:text-gray-100">
      {contentStats.words.toLocaleString("en-NG")}
    </p>
  </div>

  <div>
    <p className="text-xs text-gray-500 dark:text-gray-400">
      Characters
    </p>
    <p className="mt-1 text-lg font-bold text-gray-900 dark:text-gray-100">
      {contentStats.characters.toLocaleString("en-NG")}
    </p>
  </div>

  <div>
    <p className="text-xs text-gray-500 dark:text-gray-400">
      Reading time
    </p>
    <p className="mt-1 text-lg font-bold text-gray-900 dark:text-gray-100">
      {contentStats.readingMinutes}{" "}
      {contentStats.readingMinutes === 1 ? "min" : "mins"}
    </p>
  </div>
</div>

      <div className="border-t border-gray-200 px-5 py-3 dark:border-gray-700">
        <p className="text-xs text-gray-500">
          {mode === "visual"
            ? "Write and format your article visually. You can also paste formatted content from webpages or documents. Use Code to edit the HTML directly."
            : "You are editing the HTML source. Switch to Visual to preview the rendered article and continue writing with the formatting toolbar."}
        </p>
      </div>
    </div>
  );
}
