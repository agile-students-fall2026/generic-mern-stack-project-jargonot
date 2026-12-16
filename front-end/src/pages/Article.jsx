import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import BackButton from "./Back_Button";
import DOMPurify from "dompurify";
import { getArticle } from "../services/articleCache";
import useFavorites from "../hooks/useFavorites";
import FavoriteButton from "./Favorite_Button";
import axios from "axios";
import Navbar from "./Navbar";
import "../styles/Article.css";

const sanitizeOptions = {
  FORBID_TAGS: ["style", "form", "annotation", "annotation-xml"],
  ADD_FORBID_CONTENTS: ["annotation", "annotation-xml"],
  FORBID_ATTR: ["style"],
};

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function createGlossary(article) {
  const terms = article?.dejargoned?.jargonWords;
  const explanations = article?.dejargoned?.dejargonWords;
  if (!Array.isArray(terms) || !Array.isArray(explanations)) {
    return new Map();
  }

  return new Map(
    terms.flatMap((term, index) => {
      const explanation = explanations[index];
      if (
        typeof term !== "string" ||
        !term.trim() ||
        typeof explanation !== "string" ||
        !explanation.trim()
      ) {
        return [];
      }

      return [[term.toLowerCase(), { term, explanation, index }]];
    })
  );
}

function createGlossaryPattern(glossary) {
  const terms = [...glossary.keys()]
    .sort((left, right) => right.length - left.length)
    .map(escapeRegExp);
  return terms.length
    ? new RegExp(`(?<![\\p{L}\\p{N}])(${terms.join("|")})(?![\\p{L}\\p{N}])`, "giu")
    : null;
}

function addGlossaryButtons(html, glossary, activeIndex) {
  if (!html || !glossary.size) {
    return html;
  }

  const pattern = createGlossaryPattern(glossary);
  const container = document.createElement("div");
  container.innerHTML = html;
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) {
    textNodes.push(walker.currentNode);
  }

  const seen = new Set();
  for (const textNode of textNodes) {
    let parent = textNode.parentElement;
    let isVisible = true;
    while (parent && parent !== container) {
      const style = window.getComputedStyle(parent);
      if (
        parent.hidden ||
        parent.getAttribute("aria-hidden") === "true" ||
        parent.classList.contains("ltx_title_document") ||
        parent.classList.contains("ltx_nodisplay") ||
        style.display === "none" ||
        style.visibility === "hidden" ||
        style.visibility === "collapse"
      ) {
        isVisible = false;
        break;
      }
      parent = parent.parentElement;
    }
    if (!isVisible) {
      continue;
    }

    const text = textNode.nodeValue;
    let position = 0;
    let match;
    const fragment = document.createDocumentFragment();
    pattern.lastIndex = 0;

    while ((match = pattern.exec(text)) !== null) {
      const key = match[0].toLowerCase();
      fragment.append(document.createTextNode(text.slice(position, match.index)));

      if (!seen.has(key)) {
        const entry = glossary.get(key);
        const button = document.createElement("button");
        button.type = "button";
        button.className =
          "cursor-pointer rounded-sm bg-[var(--accent-bg)] px-0.5 text-[var(--accent)] underline decoration-dotted underline-offset-2 hover:bg-[var(--accent-border)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]";
        button.dataset.glossaryIndex = String(entry.index);
        button.setAttribute(
          "aria-expanded",
          String(entry.index === activeIndex)
        );
        button.setAttribute("aria-haspopup", "dialog");
        button.setAttribute("aria-controls", "jargon-popup");
        button.textContent = match[0];
        fragment.append(button);
        seen.add(key);
      } else {
        fragment.append(document.createTextNode(match[0]));
      }

      position = pattern.lastIndex;
    }

    if (position > 0) {
      fragment.append(document.createTextNode(text.slice(position)));
      textNode.replaceWith(fragment);
    }
  }

  return container.innerHTML;
}

function renderBodyWithGlossary(body, glossary, activeIndex) {
  const pattern = createGlossaryPattern(glossary);
  if (!pattern) {
    return body;
  }

  const seen = new Set();
  const parts = [];
  let position = 0;
  let match;
  let key = 0;

  while ((match = pattern.exec(body)) !== null) {
    const term = match[0];
    const normalizedTerm = term.toLowerCase();
    parts.push(body.slice(position, match.index));
    if (!seen.has(normalizedTerm)) {
      const entry = glossary.get(normalizedTerm);
      parts.push(
        <button
          key={key++}
          type="button"
          data-glossary-index={entry.index}
          aria-expanded={entry.index === activeIndex}
          aria-haspopup="dialog"
          aria-controls="jargon-popup"
          className="cursor-pointer rounded-sm bg-[var(--accent-bg)] px-0.5 text-[var(--accent)] underline decoration-dotted underline-offset-2 hover:bg-[var(--accent-border)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
        >
          {term}
        </button>
      );
      seen.add(normalizedTerm);
    } else {
      parts.push(term);
    }
    position = pattern.lastIndex;
  }

  parts.push(body.slice(position));
  return parts;
}

function ArticlePageLayout({ children }) {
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

export default function Article() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [articleResult, setArticleResult] = useState({
    id: null,
    article: null,
    error: null,
  });
  const [activeWordState, setActiveWordState] = useState(null);
  const article = articleResult.id === id ? articleResult.article : null;
  const error = articleResult.id === id ? articleResult.error : null;
  const loading = articleResult.id !== id;
  const activeWord = activeWordState?.articleId === id ? activeWordState : null;
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [reportMessage, setReportMessage] = useState("");
  const [reportStatus, setReportStatus] = useState("");
  const [sendingReport, setSendingReport] = useState(false);
  const { favoriteIds, toggle } = useFavorites();

  useEffect(() => {
    let cancelled = false;

    getArticle(id)
      .then((articleData) => {
        if (!cancelled) {
          setArticleResult({ id, article: articleData, error: null });
        }
      })
      .catch((requestError) => {
        if (!cancelled) {
          setArticleResult({
            id,
            article: null,
            error: requestError.response?.status === 404
              ? "Article not found."
              : "Unable to load article.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const body = typeof article?.body === "string" ? article.body : "";
  const glossary = useMemo(() => createGlossary(article), [article]);
  const safeHTML = useMemo(() => {
    const sanitizedHTML = DOMPurify.sanitize(
      article?.bodyHTML || "",
      sanitizeOptions
    );
    return addGlossaryButtons(sanitizedHTML, glossary, activeWord?.index);
  }, [article?.bodyHTML, activeWord?.index, glossary]);
  const articleBody = useMemo(
    () => renderBodyWithGlossary(body, glossary, activeWord?.index),
    [activeWord?.index, body, glossary]
  );

  if (loading) {
    return (
      <ArticlePageLayout>
        <p role="status" aria-live="polite" className="py-12 text-sm text-[var(--text)]">
          Loading Article...
        </p>
      </ArticlePageLayout>
    );
  }
  if (error || !article) {
    return (
      <ArticlePageLayout>
        <p role="alert" className="py-12 text-sm text-[var(--accent)]">
          {error ?? "Unable to load article."}
        </p>
      </ArticlePageLayout>
    );
  }

  const handleGlossaryClick = (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }

    const button = event.target.closest("button[data-glossary-index]");
    if (!button) {
      return;
    }

    const index = Number(button.dataset.glossaryIndex);
    const entry = [...glossary.values()].find((word) => word.index === index);
    if (!entry) {
      return;
    }

    if (activeWord?.index === index) {
      setActiveWordState(null);
      return;
    }

    const rect = button.getBoundingClientRect();
    setActiveWordState({
      articleId: id,
      index,
      term: entry.term,
      explanation: entry.explanation,
      top: Math.max(8, Math.min(rect.bottom + 8, window.innerHeight - 160)),
      left: Math.max(8, Math.min(rect.left, window.innerWidth - 272)),
    });
  };

  const handleReportSubmit = (event) => {
    event.preventDefault(); // stop browser from reloading the page
    const token = localStorage.getItem("token");
    setSendingReport(true);
    setReportStatus("");

    axios
      .post(
        `/api/articles/${article.id}/report`,
        { message: reportMessage },
        { headers: { Authorization: "Bearer " + token } }
      )
      .then((response) => {
        setReportMessage("");
        setReportStatus(response.data.message);
      })
      .catch((err) => {
        console.error(err);
        const data = err.response?.data;
        setReportStatus(
          data?.error || data?.message || "Could not reach the server."
        );
      })
      .finally(() => {
        setSendingReport(false);
      });
  };

  // format the list of authors to be readable
  const authorList =
    article.authors.length === 1
      ? article.authors[0]
      : article.authors.length === 2
        ? `${article.authors[0]} and ${article.authors[1]}`
        : article.authors
            .slice(0, -1)
            .join(", ")
            .concat(", and ", article.authors.slice(-1));

  return (
    <ArticlePageLayout>
        <div className="pt-5">
          <BackButton />
        </div>

        <div className="mb-2 mt-6 grid grid-cols-2 border-b border-[var(--border)]">
          <button
            type="button"
            onClick={() =>
              navigate(`/articles/${article.id}`, { state: { article } })
            }
            className="border-b-2 border-[var(--accent)] px-4 py-3 text-xs font-bold uppercase tracking-wider text-[var(--accent)]"
          >
            Original
          </button>
          <button
            type="button"
            onClick={() =>
              navigate(`/articles/${article.id}/dejargoned/b`, {
                state: { article },
              })
            }
            className="border-b-2 border-transparent px-4 py-3 text-xs font-bold uppercase tracking-wider text-[var(--text)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
          >
            De-Jargoned
          </button>
        </div>

        <header className="border-b border-[var(--border)] !pt-8 !pb-8 sm:!pt-10 sm:!pb-10">
          <p className="!mb-6 break-words text-xs font-bold uppercase leading-relaxed tracking-widest text-[var(--accent)] sm:!mb-10">
            {article.topic} · {article.publication}
          </p>
          <div className="flex items-start justify-between gap-3 sm:gap-4">
            <h1 className="!m-0 min-w-0 break-words !text-3xl tracking-tight sm:!text-5xl">
              {article.title}
            </h1>
            <FavoriteButton
              isFavorite={favoriteIds.has(String(article.id))}
              onToggle={() => toggle(article.id)}
            />
          </div>
          <p className="!mt-3 font-serif text-base italic leading-relaxed text-[var(--text)] sm:text-lg">
            By {authorList}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[var(--text)]">
              {new Date(article.publishedDate).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "UTC",
              })}
              {" · "}
              {article.readingTimeMinutes} min read
            </p>
            <button
              type="button"
              className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] hover:underline"
              onClick={() => {
                setReportStatus("");
                setIsReportOpen(true);
              }}
            >
              Report an issue
            </button>
          </div>
        </header>

        {article.thumbnailUrl && (
          <figure className="mt-8">
            <img
              className="article-image-background max-h-[34rem] w-full border border-[var(--border)] object-contain p-4"
              src={article.thumbnailUrl}
              alt={article.title}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </figure>
        )}

        <section className="mt-8">
          <div className="article-content mb-2 text-base text-left">
            {article.bodyHTML ? (
              <div
                className="font-serif"
                onClick={handleGlossaryClick}
                dangerouslySetInnerHTML={{ __html: safeHTML }}
              />
            ) : (
              <p className="font-serif" onClick={handleGlossaryClick}>
                {articleBody}
              </p>
            )}
          </div>
        </section>
        {activeWord && (
          <div
            id="jargon-popup"
            role="dialog"
            aria-label={`Explanation for ${activeWord.term}`}
            className="fixed z-50 mt-2 max-h-[calc(100vh-1rem)] w-[calc(100vw-1rem)] max-w-64 overflow-y-auto rounded-lg border border-[var(--accent-border)] bg-[var(--surface)] p-3 text-sm font-normal text-[var(--text-h)] shadow-lg"
            style={{ top: activeWord.top, left: activeWord.left }}
          >
            <span>{activeWord.explanation}</span>
            <button
              type="button"
              aria-label="Close popup"
              className="ml-2 font-semibold text-[var(--accent)] hover:underline"
              onClick={() => setActiveWordState(null)}
            >
              Close
            </button>
          </div>
        )}

        {isReportOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="report-title"
              className="w-full max-w-md border border-[var(--border)] bg-[var(--surface)] p-6 text-left text-[var(--text-h)] shadow-xl"
            >
              <h3 id="report-title" className="mb-3 text-xl font-bold">
                Report an issue
              </h3>
              <form onSubmit={handleReportSubmit}>
                <label
                  htmlFor="report-message"
                  className="mb-2 block text-sm font-medium"
                >
                  What's wrong with this article?
                </label>
                <textarea
                  id="report-message"
                  autoFocus
                  rows={4}
                  maxLength={500}
                  placeholder="e.g. a jargon explanation is wrong, or images don't load"
                  className="w-full border border-[var(--border)] bg-[var(--surface)] p-3 text-[var(--text-h)] focus:outline-2 focus:outline-[var(--accent)]"
                  value={reportMessage}
                  onChange={(event) => setReportMessage(event.target.value)}
                />
                <p className="mb-3 text-right text-xs text-[var(--text)]">
                  {reportMessage.length}/500
                </p>
                {reportStatus && (
                  <p className="mb-3 text-sm text-[var(--text)]">
                    {reportStatus}
                  </p>
                )}
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    className="cursor-pointer border border-[var(--border)] px-4 py-2 text-xs font-bold uppercase tracking-wider hover:bg-[var(--surface-secondary)]"
                    onClick={() => setIsReportOpen(false)}
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={sendingReport || reportMessage.trim() === ""}
                    className="cursor-pointer bg-[var(--accent-button-bg)] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[var(--accent-button-text)] hover:bg-[var(--accent-button-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {sendingReport ? "Sending..." : "Send"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
    </ArticlePageLayout>
  );
}
