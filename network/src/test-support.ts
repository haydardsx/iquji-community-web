import type { IqujiFetchImplementation } from "./http-transport.js";

export type IqujiFetchRecord = {
  request: Request;
};

export function createIqujiFetchRecorder(
  responder: (request: Request) => Response | Promise<Response>,
) {
  const records: IqujiFetchRecord[] = [];
  const fetchImplementation: IqujiFetchImplementation = async (input, init) => {
    const request = new Request(input, init);
    records.push({ request });
    return responder(request);
  };
  return { fetchImplementation, records };
}
