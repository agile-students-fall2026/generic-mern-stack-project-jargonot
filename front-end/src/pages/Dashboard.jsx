import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "./Navbar";

export default function Dashboard() {
  const [userName, setUserName] = useState("");
  const navigate = useNavigate();

   useEffect(() => {
    const token = localStorage.getItem("token");

    axios
      .get("/api/users/me", { headers: { Authorization: "Bearer " + token } })
      .then((response) => {
        setUserName(response.data.username);
      })
      .catch((err) => {
        console.error(err);
      });
  }, []);

  function handleLogout() {
    axios.post("/api/logout").catch((err) => {
      console.error(err);
    });
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  }

  const cards = [
    {
      title: "Home",
      description: "Go back to Home",
      linkText: "Return Home",
      href: "/mainpage",
    },
    {
      title: "My Favorites",
      description: "View your saved papers",
      linkText: "View Favorites",
      href: "/favorites",
    },
    {
      title: "Browse Papers",
      description: "Explore papers in the catalog",
      linkText: "View papers",
      href: "/articles",
    },
    {
      title: "Settings",
      description: "Manage your account preferences",
      linkText: "View preferences",
      href: "/settings",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)]">
      <Navbar />

      <main className="mx-auto max-w-5xl flex-1 px-12 pb-12 text-left">
        <section className="flex flex-wrap items-start justify-between gap-6 pt-6 pb-8">
          <div>
            <h1 className="!m-0 !text-5xl tracking-tight">Your dashboard.</h1>
            <p className="!mt-3 font-serif text-lg italic text-[var(--text)]">
              Welcome back, {userName}!
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 shrink-0 text-xs font-bold uppercase tracking-wider text-[var(--accent)] hover:underline"
          >
            Log Out
          </button>
        </section>

        <section className="grid gap-x-8 gap-y-6 border-t-4 border-double border-[var(--text-h)] pt-6 sm:grid-cols-2">
          {cards.map((card) => (
            <article
              key={card.title}
              className="border-b border-[var(--border)] pb-6"
            >
              <h2 className="!mb-2 !text-2xl tracking-tight">{card.title}</h2>
              <p className="text-sm leading-relaxed text-[var(--text)]">
                {card.description}
              </p>
              <a
                className="mt-4 inline-block text-xs font-bold uppercase tracking-wider text-[var(--accent)] hover:underline"
                href={card.href}
              >
                {card.linkText}
              </a>
            </article>
          ))}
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
