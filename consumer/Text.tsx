import { IqujiTextEditor } from "@iquji-community/web-editor/text";
import { useState } from "react";

export default function Text() {
  const [value, setValue] = useState("Notebook");
  return (
    <IqujiTextEditor
      preset="text"
      ariaLabel="Notes"
      value={value}
      onChange={setValue}
      labels={{
        edit: "Edit",
        preview: "Preview",
        format: "Format",
        invalid: "Invalid text",
      }}
      footer={<output>{value.length} characters</output>}
    />
  );
}
