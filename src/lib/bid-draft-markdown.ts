import TurndownService from "turndown";
import { marked } from "marked";

marked.setOptions({ gfm: true, breaks: false });

export function markdownToHtml(markdown: string): string {
  const trimmed = markdown.trim();
  if (!trimmed) return "";
  return marked.parse(trimmed, { async: false }) as string;
}

export function createBidDraftTurndown(): TurndownService {
  return new TurndownService({
    headingStyle: "atx",
    bulletListMarker: "-",
    codeBlockStyle: "fenced",
  });
}

export function htmlToMarkdown(html: string, turndown: TurndownService): string {
  const compact = html.replace(/\s/g, "");
  if (!compact || compact === "<p></p>" || compact === "<p><br></p>") {
    return "";
  }
  return turndown.turndown(html).trimEnd();
}
