import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Navbar from "./Navbar";
import useFavorites from "../hooks/useFavorites";
import ArticleCard from "./ArticleCard";

const authConfig = () => {
  const token = localStorage.getItem("token");
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
};

export default function Favorite() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { removeFavorite } = useFavorites();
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
          setError(
            error.response?.status === 401
              ? "Please log in to see your favourites."
              : error.message
          );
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
    const removedArticle = favorites.find((paper) => paper.id === id);

    setError(null);
    setFavorites((current) => current.filter((paper) => paper.id !== id));

    try {
      await removeFavorite(id);
    } catch (err) {
      setFavorites((current) =>
        removedArticle && !current.some((paper) => paper.id === id)
          ? [...current, removedArticle]
          : current
      );
      setError(err.message);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)]">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-12 pb-20 pt-10">
        <section className="pt-6 pb-4 text-left">
          <h1 className="!m-0 !text-5xl tracking-tight">Your reading list.</h1>
          <p className="!mt-3 font-serif text-lg italic text-[var(--text)]">
            All of your favorite papers in one place.
          </p>
        </section>

        <section className="mt-2">
          {error && <p className="mb-4 text-red-600">{error}</p>}
          {loading ? (
            <p role="status" aria-live="polite">
              Loading favourites...
            </p>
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

      <footer className="mx-auto w-full max-w-5xl px-12 pb-8">
        <div className="flex items-center justify-between border-t-4 border-double border-[var(--text-h)] pt-4">
          <Link to="/mainpage" className="font-serif text-xl font-bold">
            Jargonot
          </Link>

          <span className="font-serif text-sm italic text-[var(--text)]">
            Research, made readable.
          </span>
        </div>
      </footer>
    </div>
  );
}
