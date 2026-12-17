import {
  IqujiButton,
  IqujiDialog,
  IqujiField,
  IqujiInput,
  IqujiTree,
  IqujiTreeList,
  type IqujiTreeProps,
} from "@iquji-community/web-component";
import {
  IqujiDataTable,
  IqujiTreeTable,
} from "@iquji-community/web-component/data-table";
import { IqujiLogViewer } from "@iquji-community/web-component/log-viewer";

import { useState } from "react";

type Shelf = { title: string; items?: Shelf[] };
const shelves: IqujiTreeProps<Shelf> = {
  items: [
    {
      title: "Nature",
      items: [{ title: "Alpine plants" }, { title: "Wild birds" }],
    },
  ],
  getId: (item) => item.title,
  getLabel: (item) => item.title,
  getChildren: (item) => item.items,
  label: "Shelves",
};

export default function Records() {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("Field guide");
  return (
    <div className="library-content">
      <IqujiButton variant="secondary" onClick={() => setOpen(true)}>
        Edit title
      </IqujiButton>
      <IqujiDialog
        closeLabel="Close"
        title="Edit catalog entry"
        description="Changes appear in the collection as you type."
        size="sm"
        actions={<IqujiButton onClick={() => setOpen(false)}>Done</IqujiButton>}
        open={open}
        onOpenChange={setOpen}
      >
        <IqujiField label="Book title">
          <IqujiInput
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </IqujiField>
      </IqujiDialog>
      <IqujiDataTable
        label="Items"
        columns={[{ accessorKey: "title", header: "Title" }]}
        data={[{ title }]}
      />
      <IqujiTree {...shelves} />
      <IqujiTreeList
        {...shelves}
        label="Borrowing"
        renderMeta={(item) => item.items?.length ?? "Available"}
      />
      <IqujiTreeTable
        {...shelves}
        label="Stock"
        columns={[{ accessorKey: "title", header: "Shelf" }]}
      />
      <IqujiLogViewer locale="en-US" logs={["Collection loaded"]} />
    </div>
  );
}
