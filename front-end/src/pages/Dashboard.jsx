import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
    <div className="min-h-screen bg-[var(--bg)]">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl px-12 pb-20 pt-10">
        <section className="mb-8">
          <div className="flex items-center justify-between">
            <h1 className="mb-1 text-3xl font-bold">My Dashboard</h1>
            <button
              type="button"
              onClick={handleLogout}
              className="font-semibold text-purple-600 hover:underline"
            >
              Log Out
            </button>
          </div>
          <p className="text-gray-600">Welcome back, {userName}!</p>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <article
              key={card.title}
              className="rounded-lg border border-gray-200 p-6"
            >
              <h3 className="mb-2 text-lg font-bold">{card.title}</h3>
              <p className="mb-4 text-gray-600">{card.description}</p>
              <a
                className="font-semibold text-purple-600 hover:underline"
                href={card.href}
              >
                {card.linkText}
              </a>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
