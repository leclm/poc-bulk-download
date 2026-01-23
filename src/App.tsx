import { useState } from "react";
// import files from "./localFiles.json";
import files from "./remoteFiles.json";
import type { FileItem } from "./utils/constants";
import { useBulkDownloadWorker } from "./hooks/useBulkDownload";

function App() {
  const [selected, setSelected] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);

  const { start, progress, error } = useBulkDownloadWorker();

  const handleDownload = () => {
    const selectedFiles = (files as FileItem[]).filter(f =>
      selected.includes(f.id)
    );

    if (!selectedFiles.length) {
      alert("Selecione pelo menos um arquivo");
      return;
    }

    setLoading(true);
    start(selectedFiles)
  };

  const typedFiles = files as FileItem[];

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

  return (
    <div className="app-container">
      <h1>POC - Download em lote</h1>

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
          Selecionar todos
        </button>        
      </div>

      <button
        className="download-button"
        onClick={handleDownload}
        disabled={loading}
      >
        {loading ? "Processando..." : "Download selecionados"}
      </button>

      {loading && progress && (
        <p className="loading-text">
          Baixando {progress.current} ({progress.completed}/
          {progress.total})
        </p>
      )}

      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );

}

export default App;
