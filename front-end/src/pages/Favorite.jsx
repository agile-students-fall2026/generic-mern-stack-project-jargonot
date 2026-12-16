import { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "./Navbar";
import ArticleCard from "./ArticleCard";

const authConfig = () => {
  const token = localStorage.getItem("token");
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
};

export default function Favorite() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    axios
      .get("/api/favorites", authConfig())
      .then((response) => {
        if (!cancelled) {
          setFavorites(response.data.data);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setError(error.response?.status === 401
              ? "Please log in to see your favourites."
              : error.message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleRemove = async (id) => {
    const previous = favorites;
    setFavorites((current) => current.filter((paper) => paper.id !== id));

    try {
      await axios.delete(`/api/favorites/${id}`, authConfig());
    } catch (err) {
      setFavorites(previous);
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl px-12 pb-20 pt-10">
        <section className="pt-6 pb-4 text-left">
          <h1 className="!m-0 !text-5xl tracking-tight">Your reading list.</h1>
          <p className="!mt-3 font-serif text-lg italic text-[var(--text)]">
            All of your favorite papers in one place.
          </p>
        </section>

        <section className="mt-2">
          {error && <p className="mb-4 text-red-600">{error}</p>}
          {loading ? (
            <p role="status" aria-live="polite">Loading favourites...</p>
          ) : favorites.length === 0 ? (
            <p>You haven't saved any papers yet</p>
          ) : (
            favorites.map((paper) => (
              <ArticleCard
                key={paper.id}
                details={paper}
                isFavorite={true}
                onToggleFavorite={handleRemove}
              />
            ))
          )}
        </section>
      </main>
    </div>
  );
}
