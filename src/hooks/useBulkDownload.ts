import { useEffect, useRef, useState } from 'react';
import type {
  FileItem,
  WorkerResponse,
} from '../utils/constants';

type Progress = {
  completed: number;
  total: number;
  current?: string;
};

export function useBulkDownloadWorker() {
  const workerRef = useRef<Worker | null>(null);

  const [progress, setProgress] = useState<Progress | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    workerRef.current = new Worker(
      new URL('../workers/bulkDownload.worker.ts', import.meta.url),
      { type: 'module' }
    );

    workerRef.current.onmessage = (
      event: MessageEvent<WorkerResponse>
    ) => {
      switch (event.data.type) {
        case 'PROGRESS':
          setProgress(event.data.payload);
          break;

        case 'DONE': {
          const url = URL.createObjectURL(event.data.payload.blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'poc-bulk-download.zip';
          a.click();
          URL.revokeObjectURL(url);
          break;
        }

        case 'ERROR':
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

    workerRef.current?.postMessage({
      type: 'START',
      payload: { files },
    });
  };

  return {
    start,
    progress,
    error,
  };
}
