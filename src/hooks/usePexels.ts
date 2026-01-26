import { useEffect, useState } from "react";
import { searchPexels } from "../services/pexels";
import type { FileItem } from "../utils/constants";

export function usePexels(query = "nature", perPage = 10) {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    searchPexels(query, perPage)
      .then(data => {
        if (!mounted) return;

        const mapped: FileItem[] = data.photos.map((photo: any) => ({
          id: photo.id,
          name: `pexels-${photo.id}.jpg`,
          url: photo.src.original
        }));

        setFiles(mapped);
      })
      .catch(() => setError("Erro ao carregar imagens"))
      .finally(() => setLoading(false));

    return () => {
      mounted = false;
    };
  }, [query, perPage]);

  return { files, loading, error };
}
