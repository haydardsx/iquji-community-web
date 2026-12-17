import {
  IqujiButton,
  IqujiTree,
  IqujiTreeList,
} from "@iquji-community/web-component";
import { IqujiAppShell } from "@iquji-community/web-component/layouts";
import { IqujiPageHeader } from "@iquji-community/web-component/patterns";
import { IqujiWindowTitleBar } from "@iquji-community/web-component/window";
import { IqujiWorkbench } from "@iquji-community/web-component/workbench";

export function Minimal() {
  const categories = {
    label: "Categories",
    items: ["Fiction", "History"],
    getId: (item: string) => item,
    getLabel: (item: string) => item,
    getChildren: () => undefined,
  };
  return (
    <IqujiAppShell
      brand="Library"
      navigationLabel="Browse"
      navigation={[]}
      header={<IqujiPageHeader title="Books" />}
    >
      <IqujiWorkbench
        labels={{}}
        titleBar={<IqujiWindowTitleBar>Preview</IqujiWindowTitleBar>}
        primary={
          <>
            <IqujiButton>Read</IqujiButton>
            <IqujiTree {...categories} />
            <IqujiTreeList {...categories} />
          </>
        }
      />
    </IqujiAppShell>
  );
}
