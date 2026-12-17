import {
  createIqujiRichTextPreset,
  IqujiRichTextEditor,
} from "@iquji-community/web-editor/rich-text";
import type { JSONContent } from "@tiptap/core";
import { useState } from "react";

const preset = createIqujiRichTextPreset();

export default function Rich() {
  const [value, setValue] = useState<JSONContent>({
    type: "doc",
    content: [
      { type: "paragraph", content: [{ type: "text", text: "Manuscript" }] },
    ],
  });
  return (
    <IqujiRichTextEditor
      assembly={preset}
      ariaLabel="Draft"
      value={value}
      onChange={setValue}
      footer={
        <output>
          {value.content?.[0]?.content?.[0]?.text?.length ?? 0} characters
        </output>
      }
    />
  );
}
