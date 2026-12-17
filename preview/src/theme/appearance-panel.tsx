import { IqujiIcon } from "@iquji-community/web-icons";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  createSkin,
  exportedSkin,
  type Preset,
  parseSkin,
  presets,
  type Skin,
  skinCss,
} from "../skins";

const key = "community-web:style";
const eventName = "web-style-change";
const initial = createSkin("standard");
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
  useEffect(() => {
    document.documentElement.dataset.density = value.density;
  }, [value.density]);
  return <style id="web-style">{skinCss(value)}</style>;
}
export function AppearancePanel({ zh }: { zh: boolean }) {
  const value = useSkin();
  const [message, setMessage] = useState("");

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
        <div className="style-samples">
          {(Object.keys(presets) as Preset[]).map((name) => (
            <button
              type="button"
              key={name}
              aria-pressed={value.preset === name}
              onClick={() => apply(createSkin(name, value.density))}
            >
              <span
                className="style-chip"
                data-sample={name}
                aria-hidden="true"
              >
                <span />
              </span>
              <span>{presets[name][zh ? 0 : 1]}</span>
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
          <button type="button" onClick={() => apply(initial)}>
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
