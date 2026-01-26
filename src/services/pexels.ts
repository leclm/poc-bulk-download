export async function searchPexels(query = "nature", perPage = 10) {
  const res = await fetch(
    `https://api.pexels.com/v1/search?query=${query}&per_page=${perPage}`,
    {
      headers: {
        Authorization: import.meta.env.VITE_PEXELS_API_KEY
      }
    }
  );

  if (!res.ok) throw new Error("Erro ao buscar imagens");
  return res.json();
}
