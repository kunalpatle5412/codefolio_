import { ContactForm, LinkRow, ProMark, ProjectLinks, Shot, SkillGroups, TechList } from './shared';

export default function Cyberpunk({ data, preview }) {
  const profile = data.profile || {};
  const projects = profile.projects || [];
  return (
    <article className="theme theme-cyber">
      <header className="cyber-top">
        <span>cf://{data.username || 'draft'}</span>
        <span>status: published signal</span>
      </header>
      <div className="cyber-wrap">
        <p className="kicker">signal / portfolio</p>
        <div className="name-line">
          <h1>{profile.name || 'Your name'}</h1>
          <ProMark on={data.isPro} />
        </div>
        {profile.headline && <p className="headline">&gt; {profile.headline}</p>}
        <p className="bio">{profile.bio || 'Your bio will appear here.'}</p>
        {profile.location && <p className="meta">loc: {profile.location}</p>}
        <LinkRow socials={profile.socials} resumeUrl={profile.resumeUrl} />
        <section>
          <h2>Skills</h2>
          <SkillGroups skills={profile.skills} />
        </section>
        <section>
          <h2>Projects</h2>
          {projects.length === 0 && <p className="missing">No projects yet.</p>}
          <div className="cyber-grid">
            {projects.map((project, index) => (
              <article key={`${project.title}-${index}`} className="cyber-card">
                <p className="index">{String(index + 1).padStart(2, '0')}</p>
                <Shot url={project.screenshotUrl} title={project.title || 'Project'} />
                <h3>{project.title || 'Untitled project'}</h3>
                {project.description && <p>{project.description}</p>}
                <TechList items={project.techStack} />
                <ProjectLinks project={project} />
              </article>
            ))}
          </div>
        </section>
        {preview ? <p className="missing">The contact form appears on the public page.</p> : <ContactForm username={data.username} />}
        <footer className="theme-foot"><a href="/">Built with CodeFolio</a></footer>
      </div>
    </article>
  );
}
