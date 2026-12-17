import type { IqujiTerminalConnection, IqujiTerminalSize } from "./surface.js";

type EncodeFrame = (size: IqujiTerminalSize) => string | Uint8Array;

export interface IqujiTerminalTransportOptions {
  /** Omit to send no initial frame. */
  initialize?: EncodeFrame;
  /** Defaults to a JSON object with cols and rows. */
  resize?: EncodeFrame;
  onClose?: (event: CloseEvent) => void;
  onError?: (error: unknown) => void;
}

const maxFrameBytes = 64 * 1024;

function terminalUrl(path: string): string {
  const page = new URL(globalThis.location.href);
  const url = new URL(path, page);
  if (
    (url.protocol !== "http:" && url.protocol !== "https:") ||
    url.origin !== page.origin ||
    url.username ||
    url.password ||
    url.hash
  ) {
    throw new TypeError("A same-origin terminal path is required");
  }
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  return url.href;
}

export function createIqujiTerminalConnection(
  path: string,
  {
    initialize,
    resize = (size) => JSON.stringify(size),
    onClose,
    onError,
  }: IqujiTerminalTransportOptions = {},
): IqujiTerminalConnection {
  return (surface) => {
    const socket = new WebSocket(terminalUrl(path));
    socket.binaryType = "arraybuffer";
    const events = new AbortController();
    const { signal } = events;
    let stopData: (() => void) | undefined;
    let stopResize: (() => void) | undefined;
    const detach = () => {
      events.abort();
      stopData?.();
      stopResize?.();
    };
    const disconnect = () => {
      if (signal.aborted) return;
      detach();
      if (
        socket.readyState === WebSocket.CONNECTING ||
        socket.readyState === WebSocket.OPEN
      )
        socket.close();
    };
    const fail = (error: unknown) => {
      disconnect();
      onError?.(error);
    };
    const send = (frame: string | Uint8Array) => {
      if (socket.readyState !== WebSocket.OPEN) return;
      socket.send(typeof frame === "string" ? frame : frame.slice());
    };
    socket.addEventListener(
      "open",
      () => {
        try {
          if (initialize) send(initialize(surface.getSize()));
          stopData = surface.onData((data) => {
            try {
              for (
                let offset = 0;
                offset < data.byteLength;
                offset += maxFrameBytes
              ) {
                send(data.subarray(offset, offset + maxFrameBytes));
              }
            } catch (error) {
              fail(error);
            }
          });
          stopResize = surface.onResize((size) => {
            try {
              send(resize(size));
            } catch (error) {
              fail(error);
            }
          });
        } catch (error) {
          fail(error);
        }
      },
      { once: true, signal },
    );
    socket.addEventListener(
      "message",
      (event) => {
        if (event.data instanceof ArrayBuffer)
          surface.write(new Uint8Array(event.data));
      },
      { signal },
    );
    socket.addEventListener(
      "close",
      (event) => {
        detach();
        onClose?.(event);
      },
      { once: true, signal },
    );
    socket.addEventListener("error", fail, { once: true, signal });
    return disconnect;
  };
}
