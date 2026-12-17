import {
  IqujiTerminal,
  type IqujiTerminalConnection,
} from "@iquji-community/web-terminal";
import { useCallback, useState } from "react";

export default function Terminal() {
  const [status, setStatus] = useState("Opening");
  const connect = useCallback<IqujiTerminalConnection>((surface) => {
    surface.write(new TextEncoder().encode("Welcome\r\n"));
    setStatus("Connected");
    return surface.onData((data) => {
      surface.write(data);
      setStatus("Received input");
    });
  }, []);
  return (
    <>
      <output>{status}</output>
      <div style={{ height: 240 }}>
        <IqujiTerminal
          label="Console"
          connect={connect}
          onError={() => setStatus("Failed")}
        />
      </div>
    </>
  );
}
