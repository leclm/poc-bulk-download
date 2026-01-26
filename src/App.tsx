import { useEffect, useState } from "react";
// import files from "./localFiles.json";
import remoteFiles from "./remoteFiles.json";
import type { FileItem } from "./utils/constants";
import { CircularProgress } from "@mui/material";
import { useBulkDownloadWorker } from "./hooks/useBulkDownload";
import { usePexels } from "./hooks/usePexels";

function App() {
  const { files, loading: loadingFiles } = usePexels("nature", 10);
  const [selected, setSelected] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);

  const [time, setTime] = useState(0);

  const { start, progress, error } = useBulkDownloadWorker();

  const typedFiles = [...files, ...remoteFiles] as FileItem[];

  const handleDownload = () => {
    const selectedFiles = typedFiles.filter(f =>
      selected.includes(f.id)
    );

    if (!selectedFiles.length) {
      alert("Select at least one file to download");
      return;
    }

    setLoading(true);
    start(selectedFiles)
  };

  const toggleSelect = (id: number) => {
    setSelected(prev =>
      prev.includes(id)
        ? prev.filter(i => i !== id)
        : [...prev, id]
    );
  };

   if (progress && progress.completed === progress.total) {
    setTimeout(() => setLoading(false), 300);
  }

  useEffect(() => {
    const interval = setInterval(() => {
      setTime((t) => t + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="app-container">
      <h1>POC - Bulk Download</h1>

      {loadingFiles ? (
        <div style={{ display: "flex", justifyContent: "center", margin: 16 }}>
          <CircularProgress color="inherit" />
        </div>
      ) : (
        <div className="file-list">
          {typedFiles.map(file => (
            <div key={file.id} className="file-item">
              <input
                type="checkbox"
                disabled={loading}
                checked={selected.includes(file.id)}
                onChange={() => toggleSelect(file.id)}
              />
              <span>{file.name}</span>
            </div>
          ))}

        <button className="select-all-button" onClick={() => setSelected(typedFiles.map(file => file.id))}>
          Select All
        </button>   

        <button
          className="download-button"
          onClick={handleDownload}
          disabled={loading}
        >
          {loading ? "Processing..." : "Download Selected"}
        </button>    
      </div>
      )}

      {loading && progress && (
        <p className="loading-text">
          Downloading {progress.current} ({progress.completed}/
          {progress.total})
        </p>
      )}

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <h2 className="timer">⏱ Active time: {time}s</h2>
    </div>
  );

}

export default App;
