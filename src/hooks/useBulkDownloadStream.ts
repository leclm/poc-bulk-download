import { useEffect, useRef, useState } from "react";
import streamSaver from "streamsaver";
import type { FileItem } from "../utils/constants";

type Progress = {
  completed: number;
  total: number;
  current?: string;
};

type WorkerMessage =
  | { type: "CHUNK"; chunk: Uint8Array }
  | { type: "PROGRESS"; payload: Progress }
  | { type: "DONE" }
  | { type: "ERROR"; payload: { message: string } };

export function useBulkDownloadStream() {
  const workerRef = useRef<Worker | null>(null);
  const writerRef = useRef<WritableStreamDefaultWriter | null>(null);

  const [progress, setProgress] = useState<Progress | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    workerRef.current = new Worker(
      new URL("../workers/bulkDownloadStream.worker.ts", import.meta.url),
      { type: "module" }
    );

    workerRef.current.onmessage = async (
      event: MessageEvent<WorkerMessage>
    ) => {
      switch (event.data.type) {
        case "CHUNK":
          await writerRef.current?.write(event.data.chunk);
          break;

        case "PROGRESS":
          setProgress(event.data.payload);
          break;

        case "DONE":
          await writerRef.current?.close();
          break;

        case "ERROR":
          setError(event.data.payload.message);
          break;
      }
    };

    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  const start = (files: FileItem[]) => {
    setError(null);
    setProgress(null);

    const fileStream = streamSaver.createWriteStream("bulk-download.zip");
    writerRef.current = fileStream.getWriter();

    workerRef.current?.postMessage({ files });
  };

  return { start, progress, error };
}
