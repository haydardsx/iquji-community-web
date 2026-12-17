import type { Extensions } from "@tiptap/core";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";
import StarterKit from "@tiptap/starter-kit";
import {
  IqujiEditorHighlight,
  IqujiEditorTextColor,
} from "./rich-text-colors.js";
import type { IqujiRichTextAssembly } from "./rich-text-editor.js";

/** 将调用方的 Tiptap 扩展追加到默认正文预设。 */
export function createIqujiRichTextPreset(
  extensions: Extensions = [],
): IqujiRichTextAssembly {
  return {
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Underline,
      IqujiEditorHighlight,
      IqujiEditorTextColor,
      TextAlign.configure({
        types: ["heading", "paragraph"],
        defaultAlignment: null,
      }),
      ...extensions,
    ],
  };
}
