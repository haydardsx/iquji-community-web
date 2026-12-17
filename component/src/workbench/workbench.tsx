import type { ReactNode } from "react";
import { IqujiDocumentTabs, type IqujiDocumentTab } from "./document-tabs.js";
import { IqujiWorkbenchShell } from "./shell.js";
import { IqujiSplitView, type IqujiSplitViewProps } from "./split-view.js";

export interface IqujiWorkbenchDocument extends IqujiDocumentTab {
  content: ReactNode;
}

export type IqujiWorkbenchSecondary =
  | { kind: "content"; content: ReactNode; tabs?: never }
  | {
      kind: "documents";
      content?: never;
      tabs: readonly IqujiWorkbenchDocument[];
      activeId?: string | null;
      defaultActiveId?: string | null;
      onActiveChange?: (id: string | null) => void;
      onClose?: (id: string) => void;
      onAdd?: () => void;
    };

export interface IqujiWorkbenchProps
  extends Omit<IqujiSplitViewProps, "secondary"> {
  titleBar?: ReactNode;
  rail?: ReactNode;
  secondary?: IqujiWorkbenchSecondary;
  statusBar?: ReactNode;
  heightMode?: "container" | "viewport";
}

export function IqujiWorkbench({
  titleBar,
  rail,
  statusBar,
  heightMode,
  secondary,
  ...split
}: IqujiWorkbenchProps) {
  const { labels } = split;
  return (
    <IqujiWorkbenchShell
      titleBar={titleBar}
      rail={rail}
      statusBar={statusBar}
      skipLinkLabel={labels.skipToContent}
      heightMode={heightMode}
    >
      <IqujiSplitView
        {...split}
        secondary={
          secondary?.kind === "documents" ? (
            <IqujiDocumentTabs
              {...secondary}
              label={labels.documents ?? "Open documents"}
              addLabel={labels.addDocument}
              closeLabel={labels.closeDocument}
              unmountOnHide={split.unmountOnHide}
            />
          ) : (
            secondary?.content
          )
        }
      />
    </IqujiWorkbenchShell>
  );
}
