export type IqujiTerminalSize = { cols: number; rows: number };

export type IqujiTerminalSurface = {
  getSize: () => IqujiTerminalSize;
  onData: (listener: (data: Uint8Array) => void) => () => void;
  onResize: (listener: (size: IqujiTerminalSize) => void) => () => void;
  write: (data: Uint8Array) => void;
};

export type IqujiTerminalConnection = (
  surface: IqujiTerminalSurface,
) => () => void;
