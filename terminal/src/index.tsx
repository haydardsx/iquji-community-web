import type { FitAddon } from "@xterm/addon-fit";
import type { ITheme, Terminal } from "@xterm/xterm";
import { useEffect, useEffectEvent, useRef } from "react";

import type {
  IqujiTerminalConnection,
  IqujiTerminalSurface,
} from "./surface.js";
import { IQUJI_TERMINAL_THEME_DEFAULTS } from "./theme-defaults.js";

export type {
  IqujiTerminalConnection,
  IqujiTerminalSize,
  IqujiTerminalSurface,
} from "./surface.js";

export type IqujiTerminalProps = {
  label: string;
  connect: IqujiTerminalConnection;
  onError: () => void;
};

type TerminalTheme = Required<
  Pick<ITheme, "background" | "foreground" | "cursor" | "selectionBackground">
>;

const TERMINAL_THEME_TOKENS: Record<keyof TerminalTheme, string> = {
  background: "--iquji-color-terminal-bg",
  foreground: "--iquji-color-terminal-text",
  cursor: "--iquji-color-terminal-cursor",
  selectionBackground: "--iquji-color-terminal-selection",
};

/** xterm 对现代空格语法（尤其是半透明色）会回退默认色，统一转成逗号语法。 */
function normalizeXtermColor(value: string): string {
  const match = value.match(
    /^rgba?\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*([\d.]+)(%?)\s*)?\)$/i,
  );
  if (!match) return value;
  const [, red, green, blue, alpha = "1", unit] = match;
  if (red === undefined || green === undefined || blue === undefined)
    return value;
  const resolvedAlpha =
    unit === "%" ? String(Number.parseFloat(alpha) / 100) : alpha;
  return `rgba(${red}, ${green}, ${blue}, ${resolvedAlpha})`;
}

function readTerminalTheme(host: HTMLElement): TerminalTheme {
  const computed = getComputedStyle(host);
  const read = (token: string, fallback: string) => {
    const value = computed.getPropertyValue(token).trim();
    return normalizeXtermColor(value || fallback);
  };
  return {
    background: read(
      TERMINAL_THEME_TOKENS.background,
      IQUJI_TERMINAL_THEME_DEFAULTS.background,
    ),
    foreground: read(
      TERMINAL_THEME_TOKENS.foreground,
      IQUJI_TERMINAL_THEME_DEFAULTS.foreground,
    ),
    cursor: read(
      TERMINAL_THEME_TOKENS.cursor,
      IQUJI_TERMINAL_THEME_DEFAULTS.cursor,
    ),
    selectionBackground: read(
      TERMINAL_THEME_TOKENS.selectionBackground,
      IQUJI_TERMINAL_THEME_DEFAULTS.selectionBackground,
    ),
  };
}

function terminalFont(host: HTMLElement) {
  const style = getComputedStyle(host);
  return {
    fontFamily: style.fontFamily || "monospace",
    fontSize: Number.parseFloat(style.fontSize) || 14,
  };
}

function watchTerminalTheme(
  host: HTMLElement,
  onChange: (theme: TerminalTheme) => void,
): () => void {
  let active = true;
  const sync = () => {
    if (active) onChange(readTerminalTheme(host));
  };
  const mutations = new MutationObserver(sync);
  // Listen along the inheritance chain only. Changes in sibling scopes are unrelated.
  for (
    let ancestor: HTMLElement | null = host;
    ancestor;
    ancestor = ancestor.parentElement
  ) {
    mutations.observe(ancestor, {
      attributeFilter: [
        "data-theme", "data-preset",
        "data-density",
        "data-appearance",
        "data-brand",
        "class",
        "style",
      ],
      attributes: true,
    });
  }
  const scheme =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-color-scheme: dark)")
      : undefined;
  scheme?.addEventListener("change", sync);
  return () => {
    active = false;
    mutations.disconnect();
    scheme?.removeEventListener("change", sync);
  };
}

function surfaceFor(terminal: Terminal): IqujiTerminalSurface {
  const encoder = new TextEncoder();
  return {
    getSize: () => ({ cols: terminal.cols, rows: terminal.rows }),
    onData(listener) {
      const text = terminal.onData((data) => listener(encoder.encode(data)));
      const binary = terminal.onBinary((data) => {
        listener(Uint8Array.from(data, (byte) => byte.charCodeAt(0)));
      });
      return () => {
        text.dispose();
        binary.dispose();
      };
    },
    onResize(listener) {
      const subscription = terminal.onResize(listener);
      return () => subscription.dispose();
    },
    write: (data) => terminal.write(data),
  };
}

function fitTerminal(terminal: Terminal, fit: FitAddon) {
  if (!terminal.element?.getClientRects().length) return;
  const size = fit.proposeDimensions();
  if (!size || !Number.isFinite(size.cols) || !Number.isFinite(size.rows))
    return;
  const cols = Math.min(1000, size.cols);
  const rows = Math.min(500, size.rows);
  if (cols !== terminal.cols || rows !== terminal.rows)
    terminal.resize(cols, rows);
}

export function IqujiTerminal({ label, connect, onError }: IqujiTerminalProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const terminalRef = useRef<Terminal | undefined>(undefined);
  const labelTerminal = useEffectEvent((terminal: Terminal) => {
    terminal.textarea?.setAttribute("aria-label", label);
  });
  const reportError = useEffectEvent(onError);

  useEffect(() => {
    terminalRef.current?.textarea?.setAttribute("aria-label", label);
  }, [label]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let terminal: Terminal | undefined;
    let observer: ResizeObserver | undefined;
    let stopThemeSync: (() => void) | undefined;
    let disconnect: (() => void) | undefined;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      terminalRef.current = undefined;
      stopThemeSync?.();
      observer?.disconnect();
      try {
        disconnect?.();
      } finally {
        terminal?.dispose();
      }
    };

    void Promise.all([import("@xterm/xterm"), import("@xterm/addon-fit")])
      .then(([{ Terminal }, { FitAddon }]) => {
        if (disposed) return;
        const screen = new Terminal({
          ...terminalFont(host),
          minimumContrastRatio: 4.5,
          screenReaderMode: true,
          theme: readTerminalTheme(host),
        });
        terminal = screen;
        const fit = new FitAddon();
        screen.loadAddon(fit);
        screen.open(host);
        terminalRef.current = screen;
        labelTerminal(screen);
        screen.textarea?.setAttribute("aria-keyshortcuts", "Shift+Tab");
        screen.attachCustomKeyEventHandler(
          (event) => !(event.key === "Tab" && event.shiftKey),
        );
        stopThemeSync = watchTerminalTheme(host, (theme) => {
          if (disposed) return;
          screen.options.theme = theme;
          const font = terminalFont(host);
          if (
            screen.options.fontFamily !== font.fontFamily ||
            screen.options.fontSize !== font.fontSize
          ) {
            Object.assign(screen.options, font);
            fitTerminal(screen, fit);
          }
        });
        fitTerminal(screen, fit);
        observer = new ResizeObserver(([entry]) => {
          if (
            disposed ||
            !entry?.contentRect.width ||
            !entry.contentRect.height
          )
            return;
          fitTerminal(screen, fit);
        });
        observer.observe(host);
        const close = connect(surfaceFor(screen));
        if (disposed) close();
        else disconnect = close;
      })
      .catch(() => {
        if (disposed) return;
        try {
          dispose();
        } finally {
          reportError();
        }
      });

    return dispose;
  }, [connect]);

  return (
    <section aria-label={label} className="iquji-terminal">
      <div className="iquji-terminal__surface" ref={hostRef} />
    </section>
  );
}
