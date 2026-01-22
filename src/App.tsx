import { useState } from "react";
import files from "./localFiles.json";
// import files from "./remoteFiles.json";

type FileItem = {
  id: number;
  name: string;
  url: string;

};

function App() {
  const [selected, setSelected] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);

  const handleDownload = () => {
    const selectedFiles = (files as FileItem[]).filter(f =>
      selected.includes(f.id)
    );

    if (!selectedFiles.length) {
      alert("Selecione pelo menos um arquivo");
      return;
    }

    setLoading(true);
  };

  const typedFiles = files as FileItem[];

  const toggleSelect = (id: number) => {
    setSelected(prev =>
      prev.includes(id)
        ? prev.filter(i => i !== id)
        : [...prev, id]
    );
  };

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
      </div>

      <button
        className="download-button"
        onClick={handleDownload}
        disabled={loading}
      >
        {loading ? "Processando..." : "Download selecionados"}
      </button>

      {loading && <p className="loading-text">Gerando ZIP, aguarde...</p>}
    </div>
  );

}

export default App;
