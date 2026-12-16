import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "./Navbar";

function Settings() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");

    axios
      .get("/api/users/me", { headers: { Authorization: "Bearer " + token } })
      .then((response) => {
        setName(response.data.username);
        setEmail(response.data.email);
      })
      .catch((err) => {
        console.error(err);
        setMessage("Could not load account.");
      });
  }, []);

  function handleSave(event) {
    event.preventDefault();
    setMessage("");

    if (name.trim() === "" || email.trim() === "") {
      return setMessage("Name and email are required");
    }

    const token = localStorage.getItem("token");

    axios
      .put(
        "/api/users/me",
        { username: name, email: email },
        { headers: { Authorization: "Bearer " + token } },
      )
      .then((response) => {
        localStorage.setItem("user", JSON.stringify(response.data));
        setMessage("Changes saved");
      })
      .catch((err) => {
        console.error(err);
        if (err.response && err.response.data && err.response.data.message) {
          setMessage(err.response.data.message);
        } else {
          setMessage("Could not reach the server.");
        }
      });
  }

  function handleChangePassword(event) {
    event.preventDefault();
    setPasswordMessage("");

    if (
      currentPassword.trim() === "" ||
      newPassword.trim() === "" ||
      confirmPassword.trim() === ""
    ) {
      return setPasswordMessage("All password fields are required");
    }
    if (newPassword.length < 8) {
      return setPasswordMessage("New password must have at least 8 characters");
    }
    if (newPassword !== confirmPassword) {
      return setPasswordMessage("New passwords do not match");
    }

    const token = localStorage.getItem("token");

    axios
      .put(
        "/api/users/me/password",
        {
          currentPassword: currentPassword,
          newPassword: newPassword,
        },
        { headers: { Authorization: "Bearer " + token } },
      )

      .then((response) => {
        setPasswordMessage(response.data.message);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      })
      .catch((err) => {
        console.error(err);
        if (err.response && err.response.data && err.response.data.message) {
          setPasswordMessage(err.response.data.message);
        } else {
          setPasswordMessage("Could not reach the server.");
        }
      });
  }

  function handleLogout() {
    axios.post("/api/logout").catch((err) => {
      console.error(err);
    });
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  }
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <Navbar />

      <main className="mx-auto max-w-5xl px-12 pb-12 text-left">
        <section className="flex flex-wrap items-start justify-between gap-6 pt-6 pb-8">
          <div>
            <h1 className="!m-0 !text-5xl tracking-tight">Account settings.</h1>
            <p className="!mt-3 font-serif text-lg italic text-[var(--text)]">
              Manage your account information and password.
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

        <div className="grid gap-10 border-t-4 border-double border-[var(--text-h)] pt-6 lg:grid-cols-2">
          <section>
            <h2 className="mb-5 text-xs font-bold uppercase tracking-widest text-[var(--accent)]">
              Account information
            </h2>

            <form onSubmit={handleSave} className="space-y-5">
              <div>
                <label
                  htmlFor="account-name"
                  className="mb-2 block text-xs font-bold uppercase tracking-wider"
                >
                  Full Name
                </label>
                <input
                  type="text"
                  id="account-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="w-full border border-[var(--border)] bg-[var(--surface)] p-3 text-sm focus:outline-2 focus:outline-[var(--accent)]"
                />
              </div>
              <div>
                <label
                  htmlFor="account-email"
                  className="mb-2 block text-xs font-bold uppercase tracking-wider"
                >
                  Account Email
                </label>
                <input
                  type="email"
                  id="account-email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full border border-[var(--border)] bg-[var(--surface)] p-3 text-sm focus:outline-2 focus:outline-[var(--accent)]"
                />
              </div>

              {message !== "" && (
                <p role="status" className="text-sm text-[var(--accent)]">
                  {message}
                </p>
              )}

              <button
                type="submit"
                className="bg-[var(--accent-button-bg)] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[var(--accent-button-text)] transition-colors hover:bg-[var(--accent-button-hover)]"
              >
                Save Changes
              </button>
            </form>
          </section>

          <section className="border-t border-[var(--border)] pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <h2 className="mb-5 text-xs font-bold uppercase tracking-widest text-[var(--accent)]">
              Change password
            </h2>

            <form onSubmit={handleChangePassword} className="space-y-5">
              <div>
                <label
                  htmlFor="currentPassword"
                  className="mb-2 block text-xs font-bold uppercase tracking-wider"
                >
                  Current Password
                </label>
                <input
                  type="password"
                  id="currentPassword"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  className="w-full border border-[var(--border)] bg-[var(--surface)] p-3 text-sm focus:outline-2 focus:outline-[var(--accent)]"
                />
              </div>
              <div>
                <label
                  htmlFor="newPassword"
                  className="mb-2 block text-xs font-bold uppercase tracking-wider"
                >
                  New Password
                </label>
                <input
                  type="password"
                  id="newPassword"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className="w-full border border-[var(--border)] bg-[var(--surface)] p-3 text-sm focus:outline-2 focus:outline-[var(--accent)]"
                />
              </div>
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-xs font-bold uppercase tracking-wider"
                >
                  Confirm New Password
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="w-full border border-[var(--border)] bg-[var(--surface)] p-3 text-sm focus:outline-2 focus:outline-[var(--accent)]"
                />
              </div>

              {passwordMessage !== "" && (
                <p role="status" className="text-sm text-[var(--accent)]">
                  {passwordMessage}
                </p>
              )}

              <button
                type="submit"
                className="bg-[var(--accent-button-bg)] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[var(--accent-button-text)] transition-colors hover:bg-[var(--accent-button-hover)]"
              >
                Change Password
              </button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}

export default Settings;