import { Link } from 'react-router-dom';
import Seo from '../components/Seo';

function InfoNav() {
    return (
        <header className="nav">
            <Link className="logo" to="/">CodeFolio</Link>
            <nav>
                <Link to="/themes">Themes</Link>
                <Link to="/features">Features</Link>
                <Link to="/pricing">Pricing</Link>
                <Link to="/login">Log in</Link>
                <Link className="btn" to="/register">Build your portfolio</Link>
            </nav>
            <details className="mobile-menu">
                <summary aria-label="Open navigation">Menu</summary>
                <nav>
                    <Link to="/themes">Themes</Link>
                    <Link to="/features">Features</Link>
                    <Link to="/pricing">Pricing</Link>
                    <Link to="/login">Log in</Link>
                    <Link to="/register">Create account</Link>
                </nav>
            </details>
        </header>
    );
}

function InfoFooter() {
    return (
        <footer className="site-foot info-footer">
            <Link className="logo" to="/">CodeFolio</Link>
            <nav>
                <Link to="/themes">Themes</Link>
                <Link to="/features">Features</Link>
                <Link to="/pricing">Pricing</Link>
            </nav>
        </footer>
    );
}

export function ThemesPage() {
    const themes = [
        { id: 'minimal', name: 'Minimal', label: 'Clear and editorial', description: 'A focused, text-led portfolio for developers who want their work to do the talking.' },
        { id: 'corporate', name: 'Corporate', label: 'Structured and polished', description: 'A confident split-layout profile with project cards and a premium hiring-ready presentation.' },
        { id: 'cyberpunk', name: 'Cyberpunk', label: 'Bold and technical', description: 'A high-contrast terminal-inspired theme for engineers with a strong visual identity.' },
    ];
    return (
        <div className="info-page">
            <Seo title="Themes | CodeFolio" description="Choose a professional portfolio theme in CodeFolio." />
            <InfoNav />
            <main id="main">
                <section className="info-hero">
                    <p className="eyebrow">Portfolio themes</p>
                    <h1>One profile. Three distinct identities.</h1>
                    <p className="lede">Switch themes at any time. Your projects, skills, links, and bio stay in place.</p>
                </section>
                <section className="theme-gallery">
                    {themes.map((theme) => (
                        <article key={theme.id} className={`theme-showcase showcase-${theme.id}`}>
                            <div className="showcase-browser">
                                <div className="showcase-bar"><i /><i /><i /></div>
                                <div className="showcase-content">
                                    <p>{theme.label}</p>
                                    <h2>{theme.name === 'Corporate' ? 'Avery Chen' : 'Alex Morgan'}</h2>
                                    <div className="showcase-line" />
                                    <div className="showcase-grid"><span /><span /><span /></div>
                                </div>
                            </div>
                            <div>
                                <p className="eyebrow">{theme.label}</p>
                                <h2>{theme.name}</h2>
                                <p>{theme.description}</p>
                                <Link className="text-link" to="/register">Use this theme →</Link>
                            </div>
                        </article>
                    ))}
                </section>
            </main>
            <InfoFooter />
        </div>
    );
}

export function FeaturesPage() {
    const features = [
        ['Live studio', 'Edit profile, projects, skills, and social links while a real preview follows every change.'],
        ['Published snapshots', 'Your live portfolio only changes when you publish, keeping drafts private and updates controlled.'],
        ['Vanity URLs', 'Share a clean profile link that works across desktop and direct-link navigation.'],
        ['Contact delivery', 'Visitors can send messages while your personal inbox address stays hidden.'],
        ['Search metadata', 'Page titles and descriptions are generated from your public portfolio content.'],
        ['Custom domain lab', 'Explore Pro domain mapping and simulated verification through a clearly labelled workflow.'],
    ];
    return (
        <div className="info-page">
            <Seo title="Features | CodeFolio" description="Explore CodeFolio portfolio builder features." />
            <InfoNav />
            <main id="main">
                <section className="info-hero">
                    <p className="eyebrow">Built for developers</p>
                    <h1>From draft to public portfolio.</h1>
                    <p className="lede">A practical publishing workflow without losing control of your content or your inbox.</p>
                </section>
                <section className="feature-grid">
                    {features.map(([title, text], index) => (
                        <article className="feature-card" key={title}>
                            <span className="feature-number">{String(index + 1).padStart(2, '0')}</span>
                            <h2>{title}</h2>
                            <p>{text}</p>
                        </article>
                    ))}
                </section>
            </main>
            <InfoFooter />
        </div>
    );
}

export function PricingPage() {
    return (
        <div className="info-page">
            <Seo title="Pricing | CodeFolio" description="Simple CodeFolio plans for developer portfolios." />
            <InfoNav />
            <main id="main">
                <section className="info-hero pricing-hero">
                    <p className="eyebrow">Pricing</p>
                    <h1>Start free. Upgrade when the domain is yours.</h1>
                    <p className="lede">Create, preview, and publish a professional developer portfolio.</p>
                </section>
                <section className="pricing-grid">
                    <article className="price-card">
                        <p className="eyebrow">Free</p>
                        <h2>$0 <span>/ forever</span></h2>
                        <p>Everything you need to launch a portfolio.</p>
                        <ul>
                            <li>Three portfolio themes</li>
                            <li>Live studio and preview</li>
                            <li>CodeFolio vanity URL</li>
                            <li>Private contact form</li>
                        </ul>
                        <Link className="btn btn-primary" to="/register">Create free portfolio</Link>
                    </article>
                    <article className="price-card price-card-pro">
                        <p className="eyebrow">Pro lab</p>
                        <h2>$8 <span>/ month</span></h2>
                        <p>Simulated custom-domain tools for Pro plans.</p>
                        <ul>
                            <li>Custom domain mapping</li>
                            <li>Ownership verification workflow</li>
                            <li>Pro profile badge</li>
                            <li>All Free features</li>
                        </ul>
                        <Link className="btn" to="/dashboard">Explore Pro lab</Link>
                    </article>
                </section>
            </main>
            <InfoFooter />
        </div>
    );
}
