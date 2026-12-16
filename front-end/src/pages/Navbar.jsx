import { NavLink } from "react-router-dom";

export default function Navbar() {
  const navClass = ({ isActive }) =>
    `text-sm transition-colors hover:text-[var(--accent)] ${
      isActive ? "font-semibold text-[var(--text-h)]" : "text-[var(--text)]"
    }`;

  return (
    <header className="bg-[var(--bg)]">
      <div className="mx-auto max-w-5xl px-4 sm:px-8 lg:px-12">
        <div className="pt-7 pb-5 text-center">
          <NavLink
            to="/mainpage"
            className="font-serif text-4xl font-bold tracking-tight sm:text-6xl"
          >
            Jargonot
          </NavLink>

          <p className="!mt-2 font-serif text-sm italic text-[var(--text)]">
            Research, made readable
          </p>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-3 border-t border-b-4 border-double border-[var(--text-h)] py-3 text-xs sm:gap-9 sm:text-sm">
          <NavLink to="/mainpage" className={navClass}>
            Home
          </NavLink>

          <NavLink to="/articles" className={navClass}>
            Explore
          </NavLink>

          <NavLink to="/favorites" className={navClass}>
            Reading List
          </NavLink>

          <NavLink to="/dashboard" className={navClass}>
            My Dashboard
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
