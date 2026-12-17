import { BrowserOnly } from "@rspress/core/runtime";
import { lazy, Suspense } from "react";
import { ExampleScope } from "./LiveExample";

const Review = lazy(async () => ({
  default: (await import("./previews/desktop-workbench"))
    .DocumentReviewWorkbench,
}));
export default function ReviewPage({
  language,
  mode,
}: {
  language: "en" | "zh";
  mode: "full" | "window" | "page";
}) {
  return (
    <BrowserOnly>
      {() => (
        <ExampleScope language={language} full>
          <Suspense>
            <Review mode={mode} />
          </Suspense>
        </ExampleScope>
      )}
    </BrowserOnly>
  );
}
