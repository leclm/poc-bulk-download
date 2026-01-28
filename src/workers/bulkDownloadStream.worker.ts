import { Zip, ZipDeflate } from "fflate";

/// <reference lib="webworker" />

type FileItem = {
  name: string;
  url: string;
};

self.onmessage = async (e) => {
  const { files } = e.data;

  try {
    const zip = new Zip((err, chunk, final) => {
      if (err) throw err;

      self.postMessage(
        { type: "CHUNK", chunk },
        { transfer: [chunk.buffer] }
      );

      if (final) {
        self.postMessage({ type: "DONE" });
      }
    });

    let completed = 0;

    for (const file of files) {
      const res = await fetch(file.url);
      if (!res.body) throw new Error("Streaming not supported");

      const entry = new ZipDeflate(file.name);
      zip.add(entry);

      const reader = res.body.getReader();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        entry.push(value);
      }

      entry.push(new Uint8Array(0), true);

      completed++;

      self.postMessage({
        type: "PROGRESS",
        payload: {
          completed,
          total: files.length,
          current: file.name,
        },
      });
    }

    zip.end();
  } catch (err) {
    self.postMessage({
      type: "ERROR",
      payload: {
        message: err instanceof Error ? err.message : "Unexpected error",
      },
    });
  }
};
