import { IqujiButton } from "@iquji-community/web-component";
import {
  IqujiTerminal,
  type IqujiTerminalSize,
  type IqujiTerminalSurface,
} from "@iquji-community/web-terminal";
import "@iquji-community/web-terminal/styles.css";
import { useCallback, useState } from "react";
import type { ComponentPreview } from "../catalog";
import { usePreviewText } from "../i18n/use-preview-text";

function localEcho(surface: IqujiTerminalSurface) {
  return surface.onData((data) => {
    if (data[0] === 27) return;
    if (data.length === 1 && data[0] === 127) {
      surface.write(Uint8Array.of(8, 32, 8));
      return;
    }
    if (data.length === 1 && data[0] === 13) {
      surface.write(Uint8Array.of(13, 10));
      return;
    }
    surface.write(data);
  });
}

function TerminalDemo() {
  const text = usePreviewText();
  const [failed, setFailed] = useState(false);
  return (
    <div className="catalog-preview-stack catalog-preview-wide">
      <p className="catalog-preview-copy">
        {text(
          "本地键盘回显。输入任意文本，按 Shift+Tab 可离开终端。",
          "Local keyboard echo. Type any text and press Shift+Tab to leave the terminal.",
        )}
      </p>
      <IqujiTerminal
        label={text("本地回显终端", "Local echo terminal")}
        connect={localEcho}
        onError={() => setFailed(true)}
      />
      {failed && (
        <p role="status">
          {text("终端初始化失败。", "Terminal setup failed.")}
        </p>
      )}
    </div>
  );
}

function TerminalConnectionDemo() {
  const text = usePreviewText();
  const [running, setRunning] = useState(false);
  const [failed, setFailed] = useState(false);
  const [size, setSize] = useState<IqujiTerminalSize>();
  const connect = useCallback((surface: IqujiTerminalSurface) => {
    const output = new TextEncoder();
    surface.write(output.encode("Demo > ready\r\n"));
    setSize(surface.getSize());
    const unsubscribe = surface.onResize(setSize);
    const disconnect = localEcho(surface);
    return () => {
      unsubscribe();
      disconnect();
    };
  }, []);
  return (
    <div className="catalog-preview-stack catalog-preview-wide">
      <p className="catalog-preview-copy">
        {text(
          "本地模拟输入与输出。调整预览区大小可查看行列变化。",
          "Simulate input and output in memory. Resize the preview to see the current dimensions.",
        )}
      </p>
      <div className="catalog-preview-grid">
        <IqujiButton
          onClick={() => {
            setFailed(false);
            setSize(undefined);
            setRunning(!running);
          }}
        >
          {running
            ? text("关闭终端", "Close terminal")
            : text("启动模拟终端", "Start demo terminal")}
        </IqujiButton>
        <output>
          {failed
            ? text("终端初始化失败。", "Terminal setup failed.")
            : running && size
              ? text(
                  `${size.cols} 列，${size.rows} 行`,
                  `${size.cols} columns, ${size.rows} rows`,
                )
              : null}
        </output>
      </div>
      {running && (
        <IqujiTerminal
          label={text("模拟终端", "Demo terminal")}
          connect={connect}
          onError={() => {
            setFailed(true);
            setRunning(false);
          }}
        />
      )}
    </div>
  );
}

export const terminalPreviews: readonly ComponentPreview[] = [
  {
    id: "terminal",
    name: "IqujiTerminal",
    packageId: "terminal",
    packageName: "@iquji-community/web-terminal",
    category: "反馈",
    description: "通过本地键盘回显体验交互终端组件。",
    keywords: "终端 回显 terminal tty echo",
    render: () => <TerminalDemo />,
  },
  {
    id: "terminal-connection",
    name: "模拟终端会话",
    packageId: "terminal",
    packageName: "@iquji-community/web-terminal",
    category: "反馈",
    description: "在内存中模拟会话、输入与输出，并跟踪终端尺寸。",
    keywords: "终端 会话 terminal session size",
    render: () => <TerminalConnectionDemo />,
  },
];
