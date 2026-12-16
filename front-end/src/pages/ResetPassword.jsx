import { Link, useSearchParams } from "react-router-dom";
import { useState } from "react";
import axios from "axios";

function ResetPassword() {
  const [urlSearchParams] = useSearchParams();
  const [email, setEmail] = useState(urlSearchParams.get("email") || "");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (
      email.trim() === "" ||
      code.trim() === "" ||
      newPassword.trim() === "" ||
      confirmPassword.trim() === ""
    ) {
      return setError("All fields are required");
    }
    if (code.trim().length !== 8) {
      return setError("Invalid code");
    }
    if (newPassword.length < 8) {
      return setError("Password must have at least 8 characters");
    }
    if (newPassword !== confirmPassword) {
      return setError("Passwords do not match");
    }

    axios
      .post("/api/reset-password", {
        email: email,
        code: code.trim(),
        newPassword: newPassword,
      })
      .then((response) => {
        setMessage(response.data.message);
        setCode("");
        setNewPassword("");
        setConfirmPassword("");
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

      {/* Reset password form */}
      <main className="flex flex-1 items-start justify-center px-12 pt-12 pb-12">
        <div className="w-full max-w-md">
          <h1 className="!m-0 !text-5xl text-center tracking-tight">
            Reset password.
          </h1>

          <p className="!mt-4 text-center font-serif text-lg italic leading-relaxed text-[var(--text)]">
            If the account exists, we've sent you an 8-digit code. The code is
            valid for one hour.
          </p>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-8 flex flex-col gap-4 text-left"
          >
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
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
                className="w-full border border-[var(--border)] bg-[var(--surface)] px-5 py-4 text-base text-[var(--text-h)] outline-none focus:border-[var(--accent)]"
              />
            </div>

            {/* Reset code */}
            <div>
              <label
                htmlFor="code"
                className="mb-2 block text-base font-medium"
              >
                Code
              </label>

              <input
                type="text"
                id="code"
                inputMode="numeric"
                maxLength={8}
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="8-digit code from the email"
                className="w-full border border-[var(--border)] bg-[var(--surface)] px-5 py-4 text-base text-[var(--text-h)] outline-none focus:border-[var(--accent)]"
              />
            </div>

            {/* New password */}
            <div>
              <label
                htmlFor="newPassword"
                className="mb-2 block text-base font-medium"
              >
                New Password
              </label>

              <input
                type="password"
                id="newPassword"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="At least 8 characters"
                className="w-full border border-[var(--border)] bg-[var(--surface)] px-5 py-4 text-base text-[var(--text-h)] outline-none focus:border-[var(--accent)]"
              />
            </div>

            {/* Confirm password */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-base font-medium"
              >
                Confirm New Password
              </label>

              <input
                type="password"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Type it again"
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

            {/* Success message */}
            {message !== "" && (
              <p
                role="status"
                className="border-l-2 border-green-600 bg-[var(--surface-secondary)] p-3 text-sm text-green-700 dark:text-green-400"
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              className="mt-2 w-full bg-[var(--accent-button-bg)] py-5 text-sm font-bold uppercase tracking-widest text-[var(--accent-button-text)] transition-colors hover:bg-[var(--accent-button-hover)]"
            >
              Reset Password
            </button>
          </form>

          <p className="!mt-7 text-center text-base text-[var(--text)]">
            Didn't get a code?{" "}
            <Link
              to="/forgot-password"
              className="font-semibold text-[var(--accent)] hover:underline"
            >
              Send a new one
            </Link>
          </p>

          <p className="!mt-3 text-center text-sm">
            <Link
              to="/login"
              className="font-semibold text-[var(--accent)] hover:underline"
            >
              Back to Log In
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

export default ResetPassword;
