import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import BackButton from '../Back_Button';
import { getArticle, invalidateArticle } from "../../services/articleCache";
import useFavorites from "../../hooks/useFavorites";
import FavoriteButton from "../Favorite_Button";
import ArticlePageLayout from "../ArticlePageLayout";

export default function Intermediate() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [articleResult, setArticleResult] = useState({
        id: null,
        article: null,
        error: null,
    });
    const article = articleResult.id === id ? articleResult.article : null;
    const error = articleResult.id === id ? articleResult.error : null;
    const loading = articleResult.id !== id;
    const [requestSubmitted, setRequestSubmitted] = useState(false);
    const [requestError, setRequestError] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const { favoriteIds, toggle } = useFavorites();

    const submitDejargonRequest = async () => {
        setSubmitting(true);
        setRequestError(null);
        try {
            await axios.post(`/api/dejargon/${encodeURIComponent(id)}`);
            invalidateArticle(id);
            setArticleResult({
                id,
                article: await getArticle(id),
                error: null,
            });
            setRequestSubmitted(true);
        } catch (requestError) {
            console.error("Unable to submit dejargon request:", requestError);
            setRequestError("Unable to de-jargon this article. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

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

    const isDejargoned = article.dejargoned?.isDejargoned;
    const dj = article.dejargoned?.intermediate;
    const jargonWords = article.dejargoned?.jargonWords ?? [];
    const dejargonWords = article.dejargoned?.dejargonWords ?? [];

    return (
        <ArticlePageLayout>
            <div className="pt-5">
                <BackButton />
            </div>

            <div className="mb-2 mt-6 grid grid-cols-2 border-b border-[var(--border)]">
                <button
                    type="button"
                    aria-label="View original article"
                    onClick={() => navigate(`/articles/${article.id}/`, { state: { article } })}
                    className="border-b-2 border-transparent px-4 py-3 text-xs font-bold uppercase tracking-wider text-[var(--text)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
                >
                    Original
                </button>
                <span
                    aria-current="page"
                    className="border-b-2 border-[var(--accent)] px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-[var(--accent)]"
                >
                    De-Jargoned
                </span>
            </div>

            <header className="border-b border-[var(--border)] !pt-6 !pb-6 sm:!pt-8 sm:!pb-8">
                <p className="!mb-5 break-words text-xs font-bold uppercase leading-relaxed tracking-widest text-[var(--accent)] sm:!mb-8">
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
            </header>

            {isDejargoned ? (
                <>
                    <section className="mt-8 border-b border-[var(--border)] pb-5">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <h2
                                className="!text-[17.6px] font-medium uppercase tracking-wider text-[var(--text)]"
                                style={{ fontFamily: "var(--body)" }}
                            >
                                Explanation level
                            </h2>
                            <div className="flex w-fit border-b border-[var(--border)]">
                                <button
                                    type="button"
                                    aria-label="View beginner explanation"
                                    onClick={() => navigate(`/articles/${article.id}/dejargoned/b`, { state: { article } })}
                                    className="border-b-2 border-transparent px-8 py-3 text-center text-xs font-bold uppercase tracking-wider text-[var(--text)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)] sm:px-10"
                                >
                                    Beginner
                                </button>
                                <span
                                    aria-current="page"
                                    className="border-b-2 border-[var(--accent)] px-8 py-3 text-center text-xs font-bold uppercase tracking-wider text-[var(--accent)] sm:px-10"
                                >
                                    Intermediate
                                </span>
                            </div>
                        </div>
                    </section>

                    <section className="mt-8 space-y-8">
                        <article className="border-b border-[var(--border)] pb-8">
                            <h2 className="!mb-4 !text-2xl tracking-tight">1. What happened?</h2>
                            <p className="font-serif text-base leading-relaxed">{dj.whatHappened}</p>
                        </article>
                        <article className="border-b border-[var(--border)] pb-8">
                            <h2 className="!mb-4 !text-2xl tracking-tight">2. Why does it matter?</h2>
                            <p className="font-serif text-base leading-relaxed">{dj.whyItMatters}</p>
                        </article>
                        <article className="border-b border-[var(--border)] pb-8">
                            <h2 className="!mb-4 !text-2xl tracking-tight">3. What terms should I know?</h2>
                            <div className="space-y-3">
                                {jargonWords.map((term, index) => (
                                    <div key={`${term}-${index}`} className="border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
                                        <h3 className="text-sm font-bold text-[var(--accent)]">{term}</h3>
                                        <p className="!mt-1 text-sm leading-relaxed text-[var(--text)]">{dejargonWords[index]}</p>
                                    </div>
                                ))}
                            </div>
                        </article>
                        <article className="pb-4">
                            <h2 className="!mb-4 !text-2xl tracking-tight">4. Go Deeper</h2>
                            <p className="font-serif text-base leading-relaxed">{dj.goDeeper}</p>
                        </article>
                    </section>
                </>
            ) : (
                <section className="mt-8 border-t-4 border-double border-[var(--text-h)] py-8 text-center">
                    <button
                        type="button"
                        aria-label={submitting ? "Submitting de-jargon request" : requestSubmitted ? "De-jargon request submitted" : "De-jargon this article"}
                        onClick={submitDejargonRequest}
                        disabled={submitting || requestSubmitted}
                        className="bg-[var(--accent-button-bg)] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[var(--accent-button-text)] transition-colors hover:bg-[var(--accent-button-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {submitting && (
                            <span
                                aria-hidden="true"
                                className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent align-[-0.125em]"
                            />
                        )}
                        {submitting
                            ? "De-jargoning..."
                            : requestSubmitted
                              ? "Request submitted"
                              : "De-jargon this article"}
                    </button>
                    {requestError && (
                        <p role="alert" className="mt-3 text-sm text-[var(--accent)]">
                            {requestError}
                        </p>
                    )}
                </section>
            )}
        </ArticlePageLayout>
    );
}
