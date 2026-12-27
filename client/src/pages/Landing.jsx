// import { Link } from 'react-router-dom';
// import Seo from '../components/Seo';

// const themes = [
//   { username: 'demo1', theme: 'Minimal', label: 'Clear and editorial', text: 'A quiet, type-led layout that puts the work first.', href: '/u/demo1' },
//   { username: 'demo2', theme: 'Corporate', label: 'Polished and structured', text: 'A confident split-layout for product teams and hiring managers.', href: '/u/demo2' },
//   { username: 'demo3', theme: 'Cyberpunk', label: 'Bold and technical', text: 'A high-contrast portfolio for engineers with a strong point of view.', href: '/u/demo3' },
// ];

// const features = [
//   { number: '01', title: 'Build visually', text: 'Edit profile, projects, skills, links, and theme while your portfolio updates beside you.' },
//   { number: '02', title: 'Publish safely', text: 'Draft privately, review the live preview, then publish one saved snapshot to the world.' },
//   { number: '03', title: 'Share anywhere', text: 'Use a clean vanity URL that works on desktop, mobile, and direct-link navigation.' },
//   { number: '04', title: 'Receive messages', text: 'Give visitors a private contact form without publishing your personal email address.' },
// ];

// export default function Landing() {
//   return (
//     <div className="landing-page">
//       <Seo title="CodeFolio - Developer portfolios, made clear" description="Build and publish a polished developer portfolio in minutes." />
//       <a className="skip" href="#main">Skip to content</a>
//       <header className="nav">
//         <Link className="logo" to="/">CodeFolio</Link>
//         <nav>
//           <Link to="/themes">Themes</Link>
//           <Link to="/features">Features</Link>
//           <Link to="/pricing">Pricing</Link>
//           <Link to="/login">Log in</Link>
//           <Link className="btn nav-cta" to="/register">Create portfolio</Link>
//         </nav>
//         <details className="mobile-menu">
//           <summary aria-label="Open navigation">Menu</summary>
//           <nav>
//             <Link to="/themes">Themes</Link>
//             <Link to="/features">Features</Link>
//             <Link to="/pricing">Pricing</Link>
//             <Link to="/login">Log in</Link>
//             <Link to="/register">Create portfolio</Link>
//           </nav>
//         </details>
//       </header>

//       <main id="main">
//         <section className="lp-hero">
//           <div className="lp-hero-copy">
//             <p className="lp-eyebrow"><span /> Built for developers</p>
//             <h1>The portfolio that makes your work easy to <em>understand.</em></h1>
//             <p className="lp-lede">Turn projects, skills, and experience into a polished public portfolio. No blank files. No CSS detours. Publish when it is ready.</p>
//             <div className="lp-actions">
//               <Link className="lp-primary" to="/register">Build your portfolio <span>→</span></Link>
//               <a className="lp-secondary" href="#themes">Explore themes</a>
//             </div>
//             <div className="lp-trust">
//               <span><strong>3</strong> curated themes</span>
//               <span><strong>Live</strong> preview</span>
//               <span><strong>One</strong> public link</span>
//             </div>
//           </div>

//           <div className="lp-hero-stage" aria-label="CodeFolio portfolio preview">
//             <div className="lp-browser">
//               <div className="lp-browser-bar">
//                 <div><i /><i /><i /></div>
//                 <span>codefolio.dev/alex</span>
//                 <b>Published</b>
//               </div>
//               <div className="lp-browser-site">
//                 <div className="lp-profile-row">
//                   <div className="lp-avatar">AM</div>
//                   <div>
//                     <small>AVAILABLE FOR OPPORTUNITIES</small>
//                     <h2>Alex Morgan</h2>
//                     <p>Full-stack developer &amp; design-minded builder</p>
//                   </div>
//                 </div>
//                 <div className="lp-skill-row"><span>React</span><span>Node.js</span><span>PostgreSQL</span><span>TypeScript</span></div>
//                 <div className="lp-project-row">
//                   <article><small>01</small><b>Atlas</b><span>Developer tools</span></article>
//                   <article><small>02</small><b>Shipboard</b><span>Team releases</span></article>
//                 </div>
//               </div>
//             </div>
//             <div className="lp-float-note"><span>✓</span><div><small>Portfolio status</small><strong>Ready to share</strong></div></div>
//           </div>
//         </section>

//         <section className="lp-proof" aria-label="CodeFolio capabilities">
//           <p>Everything needed to present your work</p>
//           <div><span>Profile</span><span>Projects</span><span>Skills</span><span>Links</span><span>Contact</span></div>
//         </section>

//         <section className="lp-workflow" id="workflow">
//           <div className="lp-section-heading">
//             <p className="lp-eyebrow"><span /> Simple from draft to live</p>
//             <h2>Build once. Publish with confidence.</h2>
//             <p>A focused studio keeps content and presentation separate, so every edit is intentional.</p>
//           </div>
//           <div className="lp-workflow-grid">
//             <article>
//               <span className="lp-step">01</span>
//               <div className="lp-mini-form"><i /><i /><i /><b /></div>
//               <h3>Enter your work</h3>
//               <p>Add a profile, categorized skills, and the projects that represent you best.</p>
//             </article>
//             <article>
//               <span className="lp-step">02</span>
//               <div className="lp-mini-theme"><i /><i /><i /></div>
//               <h3>Choose a theme</h3>
//               <p>Use one of three complete layouts while keeping all of your content consistent.</p>
//             </article>
//             <article>
//               <span className="lp-step">03</span>
//               <div className="lp-mini-publish"><span>LIVE</span><i /><i /></div>
//               <h3>Review and publish</h3>
//               <p>Preview the result, publish a snapshot, and share a clean vanity URL.</p>
//             </article>
//           </div>
//         </section>

//         <section className="lp-themes" id="themes">
//           <div className="lp-section-heading lp-themes-heading">
//             <div>
//               <p className="lp-eyebrow"><span /> Portfolio themes</p>
//               <h2>One profile. Three clear identities.</h2>
//             </div>
//             <Link className="lp-inline-link" to="/themes">Compare themes <span>→</span></Link>
//           </div>
//           <div className="lp-theme-grid">
//             {themes.map((item, index) => (
//               <article className={`lp-theme-card lp-theme-${item.theme.toLowerCase()}`} key={item.username}>
//                 <div className="lp-theme-card-head"><span>0{index + 1}</span><b>{item.theme}</b></div>
//                 <div className="lp-theme-preview">
//                   <div className="lp-theme-preview-top"><i /><i /><i /></div>
//                   <div className="lp-theme-preview-content">
//                     <div className="lp-theme-monogram">AM</div>
//                     <small>{item.label}</small>
//                     <strong>Alex Morgan</strong>
//                     <div className="lp-theme-lines"><i /><i /></div>
//                     <div className="lp-theme-projects"><span /><span /><span /></div>
//                   </div>
//                 </div>
//                 <div className="lp-theme-copy"><p>{item.text}</p><Link to={item.href}>View theme <span>→</span></Link></div>
//               </article>
//             ))}
//           </div>
//         </section>

//         <section className="lp-features" id="features">
//           <div className="lp-section-heading lp-features-heading">
//             <p className="lp-eyebrow"><span /> Built for the important details</p>
//             <h2>Professional without the overhead.</h2>
//           </div>
//           <div className="lp-feature-grid">
//             {features.map((feature) => (
//               <article key={feature.number}>
//                 <span>{feature.number}</span>
//                 <h3>{feature.title}</h3>
//                 <p>{feature.text}</p>
//               </article>
//             ))}
//           </div>
//         </section>

//         <section className="lp-outcome">
//           <div className="lp-outcome-copy">
//             <p className="lp-eyebrow lp-eyebrow-light"><span /> From idea to public</p>
//             <h2>Your next opportunity should not need a search through ten repos.</h2>
//             <p>Give every visitor a focused view of who you are, what you build, and how to start a conversation.</p>
//             <Link className="lp-primary lp-primary-light" to="/register">Create your portfolio <span>→</span></Link>
//           </div>
//           <div className="lp-outcome-list">
//             <div><span>01</span><p>Projects organized around outcomes</p></div>
//             <div><span>02</span><p>Skills grouped for quick scanning</p></div>
//             <div><span>03</span><p>One shareable profile URL</p></div>
//           </div>
//         </section>

//         <section className="lp-final">
//           <p className="lp-eyebrow"><span /> Start with what you have</p>
//           <h2>Put your work in one clear place.</h2>
//           <p>Create a private draft today. Publish when it feels ready.</p>
//           <div className="lp-actions lp-final-actions">
//             <Link className="lp-primary" to="/register">Create a free portfolio <span>→</span></Link>
//             <Link className="lp-secondary" to="/demo1">View a live example</Link>
//           </div>
//         </section>
//       </main>

//       <footer className="lp-footer">
//         <Link className="logo" to="/">CodeFolio</Link>
//         <nav><Link to="/themes">Themes</Link><Link to="/features">Features</Link><Link to="/pricing">Pricing</Link></nav>
//         <p>Portfolio infrastructure for developers.</p>
//       </footer>
//     </div>
//   );
// }
// Previous landing draft retained temporarily during redesign.
import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import './Landing.css';

const navLinks = [
  ['/themes', 'Themes'],
  ['/features', 'Features'],
  ['/pricing', 'Pricing'],
];

const themes = [
  { id: 'minimal', name: 'Minimal', href: '/u/demo1', text: 'A quiet, type-led layout that puts the work first.' },
  { id: 'corporate', name: 'Corporate', href: '/u/demo2', text: 'A split layout for product teams and hiring managers.' },
  { id: 'cyberpunk', name: 'Cyberpunk', href: '/u/demo3', text: 'A high-contrast portfolio for engineers with a point of view.' },
];

const steps = [
  { title: 'Add your work', text: 'Fill in your profile, skills, projects, and links.' },
  { title: 'Choose a theme', text: 'Switch between three layouts. Your content stays the same.' },
  { title: 'Publish and share', text: 'Check the preview, publish, and send your link to anyone.' },
];

const features = [
  { title: 'Live preview', text: 'See your portfolio update while you edit.' },
  { title: 'Private drafts', text: 'Nothing changes publicly until you publish.' },
  { title: 'Clean URL', text: 'One link that works on desktop and mobile.' },
  { title: 'Contact form', text: 'Get messages without showing your email address.' },
];

export default function Landing() {
  return (
    <div className="landing-page">
      <Seo title="CodeFolio - Developer portfolios, made clear" description="Build and publish a polished developer portfolio in minutes." />
      <a className="skip" href="#main">Skip to content</a>

      <header className="nav">
        <Link className="logo" to="/">CodeFolio</Link>
        <nav aria-label="Main">
          {navLinks.map(([to, label]) => <Link className="ld-navlink" key={to} to={to}>{label}</Link>)}
          <Link className="ld-navlink" to="/login">Log in</Link>
          <Link className="btn" to="/register">Create portfolio</Link>
        </nav>
        <details className="mobile-menu">
          <summary>Menu</summary>
          <nav aria-label="Mobile">
            {navLinks.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}
            <Link to="/login">Log in</Link>
            <Link to="/register">Create portfolio</Link>
          </nav>
        </details>
      </header>

      <main id="main">
        <section className="ld-wrap ld-hero">
          <div>
            <h1>A portfolio that makes your work easy to understand</h1>
            <p className="ld-lede">Turn your projects, skills, and experience into a public page. No blank files and no CSS detours.</p>
            <div className="ld-actions">
              <Link className="ld-button ld-button-main" to="/register">Create free portfolio</Link>
              <a className="ld-button" href="#themes">See themes</a>
            </div>
          </div>

          <div className="ld-preview" aria-hidden="true">
            <div className="ld-preview-bar">codefolio.dev/alex</div>
            <div className="ld-preview-body">
              <div className="ld-person">
                <span className="ld-avatar">AM</span>
                <div><strong>Alex Morgan</strong><p>Full-stack developer</p></div>
              </div>
              <ul className="ld-tags"><li>React</li><li>Node.js</li><li>PostgreSQL</li><li>TypeScript</li></ul>
              <div className="ld-projects">
                <div><strong>Atlas</strong><span>Developer tools</span></div>
                <div><strong>Shipboard</strong><span>Team releases</span></div>
              </div>
            </div>
          </div>
        </section>

        <section className="ld-band" id="themes">
          <div className="ld-wrap">
            <h2>Pick the look that fits you</h2>
            <div className="ld-grid ld-grid-3">
              {themes.map((theme) => (
                <article className="ld-theme" key={theme.id}>
                  <div className={`ld-swatch ld-swatch-${theme.id}`} aria-hidden="true"><i /><i /><i /></div>
                  <h3>{theme.name}</h3>
                  <p>{theme.text}</p>
                  <Link to={theme.href}>View {theme.name} demo</Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="ld-wrap ld-section">
          <h2>Go live in three steps</h2>
          <ol className="ld-grid ld-grid-3 ld-steps">
            {steps.map((step) => (
              <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>
            ))}
          </ol>
        </section>

        <section className="ld-wrap ld-section">
          <h2>What you get</h2>
          <div className="ld-grid ld-grid-4">
            {features.map((feature) => (
              <article className="ld-feature" key={feature.title}><h3>{feature.title}</h3><p>{feature.text}</p></article>
            ))}
          </div>
        </section>

        <section className="ld-final">
          <h2>Put your work in one clear place</h2>
          <p>Start a private draft today. Publish when it feels ready.</p>
          <div className="ld-actions">
            <Link className="ld-button ld-button-main" to="/register">Create free portfolio</Link>
            <Link className="ld-button" to="/u/demo1">View live example</Link>
          </div>
        </section>
      </main>

      <footer className="ld-wrap ld-footer">
        <Link className="logo" to="/">CodeFolio</Link>
        <nav aria-label="Footer">{navLinks.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}</nav>
        <p>Portfolio infrastructure for developers.</p>
      </footer>
    </div>
  );
}
