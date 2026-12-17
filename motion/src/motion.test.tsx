import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  IqujiMotion,
  IqujiMotionProvider,
  IQUJI_MOTION_VARIANTS,
} from "./index.js";

test("路由内容首帧可见且保留窄幅进场位移", () => {
  const markup = renderToStaticMarkup(
    <IqujiMotionProvider>
      <IqujiMotion.div
        initial="initial"
        animate="enter"
        variants={IQUJI_MOTION_VARIANTS.route}
      >
        内容
      </IqujiMotion.div>
    </IqujiMotionProvider>,
  );
  const rendered = new DOMParser()
    .parseFromString(markup, "text/html")
    .querySelector("div");
  expect(rendered?.textContent).toBe("内容");
  expect(rendered?.style.opacity).toBe("1");
  expect(IQUJI_MOTION_VARIANTS.route.initial.y).toBeLessThanOrEqual(4);
});
