import { Link, useParams } from 'react-router-dom';
import { curriculum } from '../data/curriculum';
import SEO from './SEO';
import SiteFooter from './SiteFooter';

export default function ModuleDetailPage() {
    const { moduleId } = useParams();
    const moduleIndex = curriculum.findIndex((m) => m.id === moduleId);
    const module = curriculum[moduleIndex];

    if (!module) {
        return (
            <main className="container" style={{ maxWidth: '860px', padding: '2.5rem 1rem 1rem' }}>
                <SEO
                    title="Module Not Found"
                    description="The requested curriculum module could not be found."
                    path={`/curriculum/${moduleId}`}
                    noindex={true}
                />
                <h1 style={{ marginBottom: '0.75rem' }}>Module not found</h1>
                <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                    We could not find that curriculum module. Explore the full Free Finance Camp curriculum below.
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <Link to="/curriculum" className="btn btn-primary">
                        View Full Curriculum
                    </Link>
                    <Link to="/" className="btn btn-outline">
                        Back Home
                    </Link>
                </div>
                <SiteFooter />
            </main>
        );
    }

    const moduleNumber = moduleIndex + 1;
    const paddedNumber = String(moduleNumber).padStart(2, '0');
    const prevModule = moduleIndex > 0 ? curriculum[moduleIndex - 1] : null;
    const nextModule = moduleIndex < curriculum.length - 1 ? curriculum[moduleIndex + 1] : null;
    const firstLesson = module.lessons[0];
    const moduleUrl = `https://freefinancecamp.com/curriculum/${module.id}`;

    const jsonLd = [
        {
            '@context': 'https://schema.org',
            '@type': 'Course',
            name: module.title,
            description: module.description,
            url: moduleUrl,
            provider: {
                '@type': 'EducationalOrganization',
                name: 'Free Finance Camp',
                url: 'https://freefinancecamp.com'
            },
            hasPart: module.lessons.map((lesson) => ({
                '@type': 'LearningResource',
                name: lesson.title,
                description: lesson.description,
                url: `https://freefinancecamp.com/lesson/${lesson.id}`
            }))
        },
        {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
                {
                    '@type': 'ListItem',
                    position: 1,
                    name: 'Home',
                    item: 'https://freefinancecamp.com/'
                },
                {
                    '@type': 'ListItem',
                    position: 2,
                    name: 'Curriculum',
                    item: 'https://freefinancecamp.com/curriculum'
                },
                {
                    '@type': 'ListItem',
                    position: 3,
                    name: module.title,
                    item: moduleUrl
                }
            ]
        }
    ];

    return (
        <main className="container" style={{ maxWidth: '920px', padding: '2.5rem 1rem 1rem' }}>
            <SEO
                title={`${module.title} (Module ${paddedNumber})`}
                description={module.description}
                path={`/curriculum/${module.id}`}
                jsonLd={jsonLd}
            />

            <nav
                aria-label="Breadcrumb"
                style={{ display: 'flex', gap: '0.8rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '1rem' }}
            >
                <Link to="/" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>← Back Home</Link>
                <span style={{ color: 'var(--text-muted)' }}>/</span>
                <Link to="/curriculum" style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Full Curriculum</Link>
                <span style={{ color: 'var(--text-muted)' }}>/</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Module {paddedNumber}</span>
            </nav>

            <div style={{
                fontSize: '0.85rem',
                fontWeight: '600',
                color: 'var(--primary)',
                letterSpacing: '0.03em',
                textTransform: 'uppercase',
                marginBottom: '0.45rem'
            }}>
                Module {paddedNumber} of {curriculum.length} · {module.lessons.length} {module.lessons.length === 1 ? 'Lesson' : 'Lessons'}
            </div>

            <h1 style={{ marginBottom: '0.65rem', fontSize: '2rem', lineHeight: '1.2' }}>
                {module.title}
            </h1>

            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '1.05rem', lineHeight: '1.6' }}>
                {module.description}
            </p>

            {firstLesson && (
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
                    <Link to={`/lesson/${firstLesson.id}`} className="btn btn-primary">
                        Start First Lesson →
                    </Link>
                    <Link to={`/learn/${firstLesson.id}`} className="btn btn-outline">
                        Open Interactive Mode
                    </Link>
                </div>
            )}

            <section aria-label="Module lessons">
                <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', fontWeight: '700' }}>
                    Lessons in this Module
                </h2>
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {module.lessons.map((lesson, idx) => {
                        const isInteractive = Boolean(lesson.widget || lesson.type === 'interactive');
                        return (
                            <Link
                                key={lesson.id}
                                to={`/lesson/${lesson.id}`}
                                className="module-lesson-card"
                            >
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '0.75rem',
                                    marginBottom: '0.4rem',
                                    flexWrap: 'wrap'
                                }}>
                                    <span style={{
                                        fontSize: '0.78rem',
                                        fontWeight: '600',
                                        color: 'var(--text-muted)',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.04em'
                                    }}>
                                        Lesson {idx + 1}
                                    </span>
                                    {isInteractive && (
                                        <span style={{
                                            fontSize: '0.72rem',
                                            fontWeight: '700',
                                            color: 'var(--primary)',
                                            backgroundColor: 'rgba(16, 185, 129, 0.12)',
                                            border: '1px solid rgba(16, 185, 129, 0.3)',
                                            borderRadius: '999px',
                                            padding: '0.15rem 0.55rem'
                                        }}>
                                            Interactive
                                        </span>
                                    )}
                                </div>
                                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.35rem', color: 'var(--text-main)' }}>
                                    {lesson.title}
                                </h3>
                                <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', margin: 0, lineHeight: '1.5' }}>
                                    {lesson.description}
                                </p>
                                <div className="curriculum-module-meta">
                                    Read lesson <span className="curriculum-module-arrow" aria-hidden="true">→</span>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </section>

            <nav
                aria-label="Module navigation"
                style={{
                    marginTop: '2.25rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    flexWrap: 'wrap'
                }}
            >
                {prevModule ? (
                    <Link to={`/curriculum/${prevModule.id}`} className="btn btn-outline" style={{ fontSize: '0.85rem' }}>
                        ← {String(moduleIndex).padStart(2, '0')}. {prevModule.title}
                    </Link>
                ) : <span />}
                {nextModule ? (
                    <Link to={`/curriculum/${nextModule.id}`} className="btn btn-outline" style={{ fontSize: '0.85rem' }}>
                        {String(moduleIndex + 2).padStart(2, '0')}. {nextModule.title} →
                    </Link>
                ) : <span />}
            </nav>

            <SiteFooter />
        </main>
    );
}
