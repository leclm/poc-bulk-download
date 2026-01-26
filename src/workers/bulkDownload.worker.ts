import JSZip from "jszip";
import type { FileItem, WorkerResponse } from "../utils/constants";

/// <reference lib="webworker" />

const CONCURRENCY_LIMIT = 10;

type WorkerMessage =
  | {
    type: 'START';
    payload: {
      files: FileItem[];
    };
  };

function postProgress(
  completed: number,
  total: number,
  current: string
) {
  self.postMessage({
    type: 'PROGRESS',
    payload: {
      completed,
      total,
      current,
    },
  } satisfies WorkerResponse);
}

async function downloadSingleFile(
  file: FileItem,
  zip: JSZip
) {
  const response = await fetch(file.url);
  if (!response.ok) {
    throw new Error(`Error downloading ${file.name}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  zip.file(file.name, arrayBuffer, {
    binary: true,
  });
}

async function downloadFilesInParallel(
  files: FileItem[],
  concurrency: number
): Promise<JSZip> {
  const zip = new JSZip();
  const total = files.length;
  let completed = 0;
  let index = 0;

  async function worker() {
    while (index < files.length) {
      const file = files[index++];
      await downloadSingleFile(file, zip);

      completed++;
      postProgress(completed, total, file.name);
    }
  }

  await Promise.all(
    Array.from({ length: concurrency }, worker)
  );

  return zip;
}

self.onmessage = async (event: MessageEvent<WorkerMessage>) => {
  if (event.data.type !== 'START') return;

  const { files } = event.data.payload;

  try {
    const zip = await downloadFilesInParallel(files, CONCURRENCY_LIMIT);

    const zipBlob = await zip.generateAsync({
      type: 'blob',
      mimeType: 'application/zip',
      streamFiles: true,
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    });


    self.postMessage({
      type: 'DONE',
      payload: { blob: zipBlob },
    } satisfies WorkerResponse);
  } catch (error) {
    self.postMessage({
      type: 'ERROR',
      payload: {
        message:
          error instanceof Error ? error.message : 'Unexpected error occurred',
      },
    } satisfies WorkerResponse);
  }
};
