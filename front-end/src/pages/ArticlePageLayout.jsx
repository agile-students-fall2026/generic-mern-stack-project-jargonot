import { Link } from "react-router-dom";
import Navbar from "./Navbar";

export default function ArticlePageLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)]">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-10 text-left sm:px-8 sm:pb-12 lg:px-12">
        {children}
      </main>
      <footer className="mx-auto w-full max-w-5xl px-4 pb-8 sm:px-8 lg:px-12">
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
