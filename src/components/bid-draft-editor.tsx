"use client";

import * as React from "react";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Undo2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  createBidDraftTurndown,
  htmlToMarkdown,
  markdownToHtml,
} from "@/lib/bid-draft-markdown";
import { cn } from "@/lib/utils";

export function BidDraftEditor({
  markdown,
  onMarkdownChange,
  className,
}: {
  markdown: string;
  onMarkdownChange: (markdown: string) => void;
  className?: string;
}) {
  const turndown = React.useMemo(() => createBidDraftTurndown(), []);
  const lastEmittedRef = React.useRef(markdown);

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      LinkExtension.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          class:
            "text-primary underline underline-offset-2 hover:text-primary/80",
        },
      }),
      Placeholder.configure({
        placeholder:
          "Generated draft appears here — edit with the toolbar or paste Markdown.",
      }),
    ],
    content: markdownToHtml(markdown),
    editorProps: {
      attributes: {
        class:
          "min-h-[280px] w-full px-3 py-2 text-sm text-foreground focus:outline-none",
      },
    },
    onUpdate: ({ editor: ed }) => {
      const md = htmlToMarkdown(ed.getHTML(), turndown);
      lastEmittedRef.current = md;
      onMarkdownChange(md);
    },
  });

  React.useEffect(() => {
    if (!editor) return;
    if (markdown === lastEmittedRef.current) return;
    lastEmittedRef.current = markdown;
    editor.commands.setContent(markdownToHtml(markdown), {
      emitUpdate: false,
    });
  }, [markdown, editor, turndown]);

  if (!editor) {
    return (
      <div
        className={cn(
          "min-h-[320px] animate-pulse rounded-lg border border-input bg-muted/30",
          className,
        )}
        aria-hidden
      />
    );
  }

  return (
    <div className={cn("bid-draft-editor flex flex-col gap-2", className)}>
      <div
        className="flex flex-wrap items-center gap-1 rounded-lg border border-input bg-muted/40 p-1"
        role="toolbar"
        aria-label="Draft formatting"
      >
        <Button
          type="button"
          variant={editor.isActive("bold") ? "secondary" : "ghost"}
          size="icon-sm"
          aria-label="Bold"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold aria-hidden />
        </Button>
        <Button
          type="button"
          variant={editor.isActive("italic") ? "secondary" : "ghost"}
          size="icon-sm"
          aria-label="Italic"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic aria-hidden />
        </Button>
        <Button
          type="button"
          variant={editor.isActive("strike") ? "secondary" : "ghost"}
          size="icon-sm"
          aria-label="Strikethrough"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          <Strikethrough aria-hidden />
        </Button>
        <Separator orientation="vertical" className="mx-0.5 h-6" />
        <Button
          type="button"
          variant={
            editor.isActive("heading", { level: 2 }) ? "secondary" : "ghost"
          }
          size="icon-sm"
          aria-label="Heading 2"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
        >
          <Heading2 aria-hidden />
        </Button>
        <Button
          type="button"
          variant={
            editor.isActive("heading", { level: 3 }) ? "secondary" : "ghost"
          }
          size="icon-sm"
          aria-label="Heading 3"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
        >
          <Heading3 aria-hidden />
        </Button>
        <Separator orientation="vertical" className="mx-0.5 h-6" />
        <Button
          type="button"
          variant={editor.isActive("bulletList") ? "secondary" : "ghost"}
          size="icon-sm"
          aria-label="Bullet list"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List aria-hidden />
        </Button>
        <Button
          type="button"
          variant={editor.isActive("orderedList") ? "secondary" : "ghost"}
          size="icon-sm"
          aria-label="Numbered list"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered aria-hidden />
        </Button>
        <Button
          type="button"
          variant={editor.isActive("blockquote") ? "secondary" : "ghost"}
          size="icon-sm"
          aria-label="Quote"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <Quote aria-hidden />
        </Button>
        <Separator orientation="vertical" className="mx-0.5 h-6" />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Undo"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
        >
          <Undo2 aria-hidden />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Redo"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
        >
          <Redo2 aria-hidden />
        </Button>
      </div>
      <div
        className={cn(
          "rounded-lg border border-input bg-transparent shadow-none transition-colors",
          "focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
          "dark:bg-input/30",
        )}
      >
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
