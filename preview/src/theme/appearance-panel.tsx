import { IqujiIcon } from "@iquji-community/web-icons";
import { IQUJI_THEME_PRESETS } from "@iquji-community/web-theme";
import { useDark } from "@rspress/core/runtime";
import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import {
  createSkin,
  exportedSkin,
  skinKey as key,
  parseSkin,
  presets,
  type Skin,
  skinCss,
} from "../skins";
import { setColorMode, useColorMode } from "./color-mode";

const eventName = "web-style-change";
const initial = createSkin("iquji");
let skin: Skin | undefined;
function current() {
  if (!skin) {
    try {
      skin = parseSkin(localStorage.getItem(key));
    } catch {
      skin = initial;
    }
  }
  return skin;
}
function subscribe(update: () => void) {
  const restore = (event: StorageEvent) => {
    if (event.key !== null && event.key !== key) return;
    skin = parseSkin(event.newValue);
    update();
  };
  window.addEventListener(eventName, update);
  window.addEventListener("storage", restore);
  return () => {
    window.removeEventListener(eventName, update);
    window.removeEventListener("storage", restore);
  };
}
export function useSkin() {
  return useSyncExternalStore(subscribe, current, () => initial);
}
function apply(next: Skin) {
  skin = next;
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {}
  window.dispatchEvent(new Event(eventName));
}
export function StyleSheet() {
  const value = useSkin();
  useLayoutEffect(() => {
    document.documentElement.dataset.preset = value.preset;
    document.documentElement.dataset.density = value.density;
  }, [value.density, value.preset]);
  return <style id="web-style">{skinCss(value)}</style>;
}
export function AppearancePanel({ zh }: { zh: boolean }) {
  const value = useSkin();
  const [message, setMessage] = useState("");

  const dark = useDark();
  const mode = useColorMode();
  const title = zh ? "外观" : "Appearance";
  const density = zh
    ? ["紧凑", "标准", "宽松"]
    : ["Compact", "Standard", "Spacious"];
  async function copy() {
    try {
      await navigator.clipboard.writeText(exportedSkin(value));
      setMessage(zh ? "已复制" : "Copied");
    } catch {
      setMessage(zh ? "复制失败" : "Copy failed");
    }
    setTimeout(() => setMessage(""), 1600);
  }
  return (
    <>
      <button
        type="button"
        aria-label={title}
        title={title}
        popoverTarget="web-appearance"
        className="web-style-button"
      >
        <IqujiIcon decorative name="sliders-horizontal" size={18} />
        <span>{title}</span>
      </button>
      <section
        className="web-appearance"
        id="web-appearance"
        popover="auto"
        aria-label={title}
      >
        <div className="style-heading">
          <strong>{zh ? "全站外观" : "Site appearance"}</strong>
          <button
            type="button"
            popoverTarget="web-appearance"
            popoverTargetAction="hide"
            aria-label={zh ? "关闭外观面板" : "Close appearance"}
          >
            <IqujiIcon decorative name="close" size={18} />
          </button>
        </div>
        <div className="style-row">
          <span>{zh ? "明暗模式" : "Color mode"}</span>
          <div className="style-choices">
            {(["system", "light", "dark"] as const).map((item, i) => (
              <button
                key={item}
                type="button"
                data-mode={item}
                aria-pressed={mode === item}
                onClick={() => setColorMode(item)}
              >
                {
                  (zh
                    ? ["跟随系统", "浅色", "深色"]
                    : ["System", "Light", "Dark"])[i]
                }
              </button>
            ))}
          </div>
        </div>
        <div className="style-samples">
          {IQUJI_THEME_PRESETS.map((name) => (
            <button
              type="button"
              key={name}
              data-preset-id={name}
              aria-pressed={value.preset === name}
              onClick={() => apply(createSkin(name, value.density))}
            >
              <span
                className="style-chip"
                data-iquji-theme-scope=""
                data-preset={name}
                data-theme={dark ? "dark" : "light"}
                aria-hidden="true"
              >
                <span className="style-mini">
                  <span className="style-mini-title">Aa</span>
                  <span className="style-mini-action" />
                </span>
              </span>
              <span>{presets[name][zh ? "zh" : "en"]}</span>
              {name === value.preset && (
                <IqujiIcon decorative name="check" size={15} />
              )}
            </button>
          ))}
        </div>
        <div className="style-row">
          <span>{zh ? "显示密度" : "Density"}</span>
          <div className="style-choices">
            {(["compact", "standard", "spacious"] as const).map((d, i) => (
              <button
                type="button"
                key={d}
                aria-pressed={value.density === d}
                onClick={() => apply({ ...value, density: d })}
              >
                {density[i]}
              </button>
            ))}
          </div>
        </div>
        <label className="style-row">
          <span>{zh ? "品牌色" : "Brand"}</span>
          <span className="style-color">
            <input
              type="color"
              aria-label={zh ? "品牌色" : "Brand"}
              value={value.color}
              onChange={(e) => apply({ ...value, color: e.target.value })}
            />
            {value.color}
          </span>
        </label>
        {(["radius", "shadow"] as const).map((prop, i) => (
          <label key={prop} className="style-row">
            <span>{(zh ? ["圆角", "阴影"] : ["Corners", "Shadow"])[i]}</span>
            <input
              type="range"
              min={0}
              max={i === 0 ? 24 : 10}
              value={value[prop]}
              onChange={(e) =>
                apply({ ...value, [prop]: e.target.valueAsNumber })
              }
            />
            <span aria-hidden="true">
              {value[prop]}
              {i === 0 ? "px" : ""}
            </span>
          </label>
        ))}
        <div className="style-footer">
          <button
            type="button"
            onClick={() => {
              apply(initial);
              setColorMode("system");
            }}
          >
            {zh ? "恢复默认" : "Reset"}
          </button>
          <button type="button" onClick={copy}>
            <IqujiIcon decorative name="copy" size={15} />
            <span aria-live="polite">
              {message || (zh ? "复制 CSS" : "Copy CSS")}
            </span>
          </button>
        </div>
      </section>
    </>
  );
}
