import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  function handleRegister(event) {
    event.preventDefault();
    setError("");

    //checking for empty fields
    if (
      name.trim() === "" ||
      email.trim() === "" ||
      password.trim() === "" ||
      confirmPassword.trim() === ""
    ) {
      return setError("All fields are required");
    }
    if (password.length < 8) {
      return setError("Password must have at least 8 characters");
    }

    if (password !== confirmPassword) {
      return setError("Passwords do not match");
    }

    //all checks passed
    // send the new account to the back-end
    axios
      .post("/api/register", {
        username: name,
        email: email,
        password: password,
      })
      .then(() => {
        navigate("/login");
      })
      .catch((err) => {
        console.error(err);

        if (err.response && err.response.data && err.response.data.message) {
          setError(err.response.data.message);
        } else {
          setError("Could not reach the server. Is the back-end running?");
        }
      });
  }
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Masthead */}
      <header className="mx-auto w-full max-w-5xl px-12">
        <div className="border-b-4 border-double border-[var(--text-h)] pt-7 pb-5 text-center">
          <div className="font-serif text-6xl font-bold tracking-tight">
            Jargonot
          </div>

          <p className="!mt-2 font-serif text-sm italic text-[var(--text)]">
            Research, made readable
          </p>
        </div>
      </header>

      {/* Registration form */}
      <main className="flex flex-1 items-start justify-center px-12 pt-12 pb-12">
        <div className="w-full max-w-md">
          <h1 className="!m-0 !text-5xl text-center tracking-tight">
            Create an account.
          </h1>

          <p className="!mt-4 text-center font-serif text-lg italic text-[var(--text)]">
            Begin your research journey.
          </p>

          <form
            onSubmit={handleRegister}
            className="mt-8 flex flex-col gap-4 text-left"
          >
            {/* Name */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-base font-medium"
              >
                Full Name
              </label>

              <input
                type="text"
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your full name"
                className="w-full border border-[var(--border)] bg-[var(--surface)] px-5 py-4 text-base text-[var(--text-h)] outline-none focus:border-[var(--accent)]"
              />
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-base font-medium"
              >
                Email
              </label>

              <input
                type="email"
                id="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
                className="w-full border border-[var(--border)] bg-[var(--surface)] px-5 py-4 text-base text-[var(--text-h)] outline-none focus:border-[var(--accent)]"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-base font-medium"
              >
                Password
              </label>

              <input
                type="password"
                id="password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Create a password"
                className="w-full border border-[var(--border)] bg-[var(--surface)] px-5 py-4 text-base text-[var(--text-h)] outline-none focus:border-[var(--accent)]"
              />

              <p className="!mt-2 text-xs text-[var(--text)]">
                At least 8 characters.
              </p>
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-base font-medium"
              >
                Confirm Password
              </label>

              <input
                type="password"
                id="confirmPassword"
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Confirm your password"
                className="w-full border border-[var(--border)] bg-[var(--surface)] px-5 py-4 text-base text-[var(--text-h)] outline-none focus:border-[var(--accent)]"
              />
            </div>

            {/* Error message */}
            {error !== "" && (
              <p
                role="alert"
                className="border-l-2 border-[var(--accent)] bg-[var(--accent-bg)] p-3 text-sm text-[var(--accent)]"
              >
                {error}
              </p>
            )}

            {/* Register button */}
            <button
              type="submit"
              className="mt-2 w-full bg-[var(--accent-button-bg)] py-5 text-sm font-bold uppercase tracking-widest text-[var(--accent-button-text)] transition-colors hover:bg-[var(--accent-button-hover)]"
            >
              Create Account
            </button>
          </form>

          {/* Login link */}
          <p className="!mt-7 text-center text-base text-[var(--text)]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-[var(--accent)] hover:underline"
            >
              Log In
            </Link>
          </p>
        </div>
      </main>
      <footer className="mx-auto w-full max-w-5xl px-12 pb-8">
        <div className="flex items-center justify-between border-t-4 border-double border-[var(--text-h)] pt-4">
          <span className="font-serif text-xl font-bold">Jargonot</span>

          <span className="font-serif text-sm italic text-[var(--text)]">
            Research, made readable.
          </span>
        </div>
      </footer>
    </div>
  );
}

export default Register;
