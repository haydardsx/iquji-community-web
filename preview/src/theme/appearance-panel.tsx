import { IqujiIcon } from "@iquji-community/web-icons";
import { IQUJI_THEME_PRESETS } from "@iquji-community/web-theme";
import { useDark } from "@rspress/core/runtime";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  createSkin,
  exportedSkin,
  skinKey as key,
  materials,
  parseSkin,
  presets,
  type Skin,
  skinCss,
  switchPreset,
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
    document.documentElement.dataset.material = value.material;
  }, [value.density, value.material, value.preset]);
  return <style id="web-style">{skinCss(value)}</style>;
}
function ColorMode({ zh }: { zh: boolean }) {
  const dark = useDark();
  const mode = useColorMode();
  const toggle = dark
    ? zh
      ? "浅色主题"
      : "Light theme"
    : zh
      ? "深色主题"
      : "Dark theme";
  const options = zh ? "明暗模式" : "Color mode";
  return (
    <fieldset className="web-mode-tools" aria-label={options}>
      <button
        type="button"
        className="mode-toggle"
        aria-label={toggle}
        title={toggle}
        onClick={() => setColorMode(dark ? "light" : "dark")}
      >
        <IqujiIcon name={dark ? "sun" : "moon"} decorative size={18} />
      </button>
      <button
        type="button"
        className="mode-options"
        popoverTarget="web-modes"
        title={options}
        aria-label={options}
      >
        <IqujiIcon name="chevron-down" size={14} decorative />
      </button>
      <div id="web-modes" popover="auto">
        {(["system", "light", "dark"] as const).map((item, i) => (
          <button
            type="button"
            key={item}
            data-mode={item}
            aria-pressed={mode === item}
            popoverTarget="web-modes"
            popoverTargetAction="hide"
            onClick={() => setColorMode(item)}
          >
            {
              (zh ? ["跟随系统", "浅色", "深色"] : ["System", "Light", "Dark"])[
                i
              ]
            }
            {mode === item && <IqujiIcon name="check" size={14} decorative />}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function AppearancePanel({ zh }: { zh: boolean }) {
  const value = useSkin();
  const [copyStatus, setCopyStatus] = useState<"idle" | "done" | "manual">(
    "idle",
  );
  const trigger = useRef<HTMLButtonElement>(null);
  const dark = useDark();
  const title = zh ? "外观" : "Appearance";
  const auto = zh ? "随风格" : "Auto";
  const defaults = presets[value.preset];
  const [copiedSkin, setCopiedSkin] = useState<Skin>();
  useEffect(() => {
    if (copyStatus !== "done") return;
    const timer = setTimeout(() => setCopyStatus("idle"), 2000);
    return () => clearTimeout(timer);
  }, [copyStatus]);
  async function copy() {
    setCopiedSkin(value);
    try {
      await navigator.clipboard.writeText(exportedSkin(value));
      setCopyStatus("done");
    } catch {
      setCopyStatus("manual");
    }
  }

  const resetOption = (prop: "radius" | "shadow" | "color", label: string) => (
    <button
      type="button"
      aria-label={label}
      aria-pressed={
        String(value[prop]).toLowerCase() ===
        String(defaults[prop]).toLowerCase()
      }
      onClick={() => apply({ ...value, [prop]: defaults[prop] })}
    >
      {auto}
    </button>
  );

  return (
    <>
      <ColorMode zh={zh} />
      <button
        type="button"
        aria-label={title}
        title={title}
        popoverTarget="web-appearance"
        ref={trigger}
        className="web-style-button"
      >
        <IqujiIcon decorative name="sliders-horizontal" size={18} />
        <span>{title}</span>
      </button>
      <section
        className="web-appearance"
        id="web-appearance"
        popover="auto"
        onToggle={(event) => {
          // WebKit 指针点击按钮时可能不聚焦。保留点击外部时用户新选的焦点。
          if (
            event.newState === "closed" &&
            document.activeElement === document.body
          )
            trigger.current?.focus({ preventScroll: true });
        }}
        aria-label={title}
      >
        <div className="style-heading">
          <strong>{title}</strong>
          <button type="button" onClick={() => apply(initial)}>
            {zh ? "恢复默认" : "Reset"}
          </button>
          <button
            type="button"
            popoverTarget="web-appearance"
            popoverTargetAction="hide"
            aria-label={zh ? "关闭外观面板" : "Close appearance"}
          >
            <IqujiIcon decorative name="close" size={18} />
          </button>
        </div>
        <div className="style-adjust">
          <div className="style-row">
            <span id="material-label">{zh ? "材质" : "Material"}</span>
            <fieldset
              className="style-choices"
              aria-labelledby="material-label"
            >
              {materials.map((material, i) => (
                <button
                  type="button"
                  key={material}
                  data-material={material}
                  aria-pressed={value.material === material}
                  onClick={() => apply({ ...value, material })}
                >
                  {
                    (zh
                      ? [auto, "实色", "磨砂", "玻璃"]
                      : [auto, "Solid", "Frosted", "Glass"])[i]
                  }
                </button>
              ))}
            </fieldset>
          </div>
          <div className="style-row">
            <span id="density-label">{zh ? "密度" : "Density"}</span>
            <fieldset className="style-choices" aria-labelledby="density-label">
              {(["compact", "standard", "spacious"] as const).map(
                (density, i) => (
                  <button
                    type="button"
                    key={density}
                    data-density={density}
                    aria-pressed={value.density === density}
                    onClick={() => apply({ ...value, density })}
                  >
                    {
                      (zh
                        ? ["紧凑", "标准", "宽松"]
                        : ["Compact", "Standard", "Spacious"])[i]
                    }
                  </button>
                ),
              )}
            </fieldset>
          </div>
          {(["radius", "shadow"] as const).map((prop) => {
            const radius = prop === "radius";
            const reading = radius
              ? `${value.radius} px`
              : value.shadow
                ? `${value.shadow}/10`
                : zh
                  ? "关闭"
                  : "Off";
            return (
              <div key={prop} className="style-row">
                <label htmlFor={`web-${prop}`}>
                  {radius ? (zh ? "圆角" : "Radius") : zh ? "阴影" : "Shadow"}
                </label>
                <div className="style-value">
                  <input
                    id={`web-${prop}`}
                    type="range"
                    min={0}
                    max={radius ? 24 : 10}
                    value={value[prop]}
                    aria-valuetext={reading}
                    onChange={(e) =>
                      apply({ ...value, [prop]: e.currentTarget.valueAsNumber })
                    }
                  />
                  <output htmlFor={`web-${prop}`}>{reading}</output>
                  {resetOption(
                    prop,
                    radius
                      ? zh
                        ? "圆角随风格"
                        : "Use preset radius"
                      : zh
                        ? "阴影随风格"
                        : "Use preset shadow",
                  )}
                </div>
              </div>
            );
          })}
          <div className="style-row">
            <label htmlFor="web-accent">{zh ? "主色" : "Accent"}</label>
            <div className="style-value">
              <label className="style-color">
                <input
                  id="web-accent"
                  type="color"
                  aria-label={zh ? "选择主色" : "Choose accent"}
                  value={value.color}
                  onChange={(e) =>
                    apply({ ...value, color: e.currentTarget.value })
                  }
                />
                {value.color.toUpperCase()}
              </label>
              {resetOption("color", zh ? "主色随风格" : "Use preset accent")}
            </div>
          </div>
          <div className="style-footer">
            <span>
              {zh ? "适用于所有组件与页面示例" : "Applies to all previews"}
            </span>
            <button type="button" onClick={copy} aria-live="polite">
              <IqujiIcon decorative name="copy" size={15} />
              {value === copiedSkin && copyStatus === "done"
                ? zh
                  ? "已复制"
                  : "Copied"
                : zh
                  ? "复制 CSS"
                  : "Copy CSS"}
            </button>
          </div>
          {value === copiedSkin && copyStatus === "manual" && (
            <textarea
              readOnly
              aria-label="CSS"
              rows={6}
              value={exportedSkin(value)}
              onFocus={(e) => e.currentTarget.select()}
            />
          )}
        </div>
        <fieldset
          className="style-samples"
          aria-label={zh ? "主题风格" : "Style"}
        >
          {IQUJI_THEME_PRESETS.map((name) => (
            <button
              type="button"
              key={name}
              data-preset-id={name}
              aria-pressed={value.preset === name}
              onClick={() => apply(switchPreset(value, name))}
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
        </fieldset>
      </section>
    </>
  );
}
