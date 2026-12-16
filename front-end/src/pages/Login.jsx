import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function handleLogin(event) {
    event.preventDefault();

    setError("");

    if (email.trim() === "" || password.trim() === "") {
      return setError("Email and password are required");
    }

    axios
      .post("/api/login", { email: email, password: password })
      .then((response) => {
        localStorage.setItem("user", JSON.stringify(response.data));
        localStorage.setItem("token", response.data.token);
        navigate("/mainpage");
      })
      .catch((err) => {
        console.error(err);
        if (err.response && err.response.data && err.response.data.message) {
          setError(err.response.data.message);
        } else {
          setError("Could not reach the server.");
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

      {/* Login form */}
      <main className="flex flex-1 items-center justify-center px-12 py-12">
        <div className="w-full max-w-md">
          {" "}
          <h1 className="!m-0 !text-6xl text-center tracking-tight">
            {" "}
            Welcome back.
          </h1>
          <p className="!mt-4 text-center font-serif text-lg italic text-[var(--text)]">
            Log in to your Jargonot account.
          </p>
          <form
            onSubmit={handleLogin}
            noValidate
            className="mt-10 flex flex-col gap-5 text-left"
          >
            {/* Email */}
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium">
                Email
              </label>

              <input
                type="email"
                id="email"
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
                className="mb-2 block text-sm font-medium"
              >
                Password
              </label>

              <input
                type="password"
                id="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                className="w-full border border-[var(--border)] bg-[var(--surface)] px-5 py-4 text-base text-[var(--text-h)] outline-none focus:border-[var(--accent)]"
              />
            </div>

            {/* Forgot password */}
            <p className="text-right text-sm">
              <Link
                to="/forgot-password"
                className="text-[var(--accent)] hover:underline"
              >
                Forgot password?
              </Link>
            </p>

            {/* Error message */}
            {error !== "" && (
              <p
                role="alert"
                className="border-l-2 border-[var(--accent)] bg-[var(--accent-bg)] p-3 text-sm text-[var(--accent)]"
              >
                {error}
              </p>
            )}

            {/* Login button */}
            <button
              type="submit"
              className="mt-2 w-full bg-[var(--accent-button-bg)] py-5 text-sm font-bold uppercase tracking-widest text-[var(--accent-button-text)] transition-colors hover:bg-[var(--accent-button-hover)]"
            >
              Log In
            </button>
          </form>
          {/* Registration */}
          <p className="!mt-7 text-center text-base text-[var(--text)]">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-[var(--accent)] hover:underline"
            >
              Sign up
            </Link>
          </p>
        </div>
      </main>

      {/* Footer */}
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

export default Login;
