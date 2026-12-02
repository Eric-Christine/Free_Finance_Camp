import { Link } from 'react-router-dom';

// Lesson paragraphs support **bold** and internal links written as [text](/path).
// A paragraph that is only a link renders as a highlighted callout.
const INLINE_TOKEN = /(\*\*.*?\*\*|\[[^\]]+\]\(\/[^)\s]*\))/g;
const LINK_TOKEN = /^\[([^\]]+)\]\((\/[^)\s]*)\)$/;

function linkProps(openInNewTab) {
    return openInNewTab ? { target: '_blank', rel: 'noopener noreferrer' } : {};
}

export function renderInlineText(paragraph, { openInNewTab = false } = {}) {
    return paragraph.split(INLINE_TOKEN).map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={i}>{part.slice(2, -2)}</strong>;
        }

        const link = part.match(LINK_TOKEN);
        if (link) {
            return (
                <Link
                    key={i}
                    to={link[2]}
                    {...linkProps(openInNewTab)}
                    style={{ color: 'var(--primary)', textDecoration: 'underline', fontWeight: 600 }}
                >
                    {link[1]}
                </Link>
            );
        }

        return <span key={i}>{part}</span>;
    });
}

export function LessonCallout({ paragraph, openInNewTab = false }) {
    const link = paragraph.trim().match(LINK_TOKEN);
    if (!link) return null;

    return (
        <Link
            to={link[2]}
            {...linkProps(openInNewTab)}
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                margin: '0.25rem 0 1.25rem',
                padding: '0.85rem 1rem',
                borderRadius: 'var(--radius)',
                border: '1px solid rgba(16, 185, 129, 0.45)',
                borderLeft: '4px solid var(--primary)',
                backgroundColor: 'rgba(16, 185, 129, 0.12)',
                color: 'var(--text-main)',
                fontWeight: 600,
                textDecoration: 'none'
            }}
        >
            <span>{link[1]}</span>
            <span aria-hidden="true" style={{ color: 'var(--primary)' }}>→</span>
        </Link>
    );
}

export function isCalloutParagraph(paragraph) {
    return LINK_TOKEN.test(paragraph.trim());
}
