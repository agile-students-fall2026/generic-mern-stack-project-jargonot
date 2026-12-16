import { useNavigate } from "react-router-dom";

/* Referenced https://markhorn.dev/blog/arrow-buttons and edited for style and functionality for implementation */

const BackButton = () => {
    const navigate = useNavigate();

    return(
        <button
            type="button"
            aria-label="Go back"
            onClick={() => navigate(-1)}
            className="not-prose flex h-9 w-9 shrink-0 items-center justify-center border border-[var(--border)] text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
            <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                strokeWidth="3"
                className="h-6 w-6 fill-none stroke-current"
            >
                <line x1="5" y1="12" x2="19" y2="12"/>
                <polyline points="12 5 5 12 12 19"/>
            </svg>
        </button>
    )
}
export default BackButton
