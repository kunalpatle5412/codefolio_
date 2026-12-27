import { ContactForm, LinkRow, ProMark, ProjectLinks, Shot, SkillGroups, TechList } from './shared';

export default function Corporate({ data, preview }) {
  const profile = data.profile || {};
  const projects = profile.projects || [];
  return (
    <article className="theme theme-corporate">
      <div className="corp">
        <aside className="corp-aside">
          <p className="kicker">Profile</p>
          <div className="name-line">
            <h1>{profile.name || 'Your name'}</h1>
            <ProMark on={data.isPro} />
          </div>
          {profile.headline && <p className="headline">{profile.headline}</p>}
          {profile.location && <p className="meta">{profile.location}</p>}
          <p className="bio">{profile.bio || 'Your bio will appear here.'}</p>
          <LinkRow socials={profile.socials} resumeUrl={profile.resumeUrl} />
          <div className="aside-skills">
            <h2>Skills</h2>
            <SkillGroups skills={profile.skills} />
          </div>
        </aside>
        <div className="corp-main">
          <section>
            <p className="section-index">01 — Selected work</p>
            <h2>Projects</h2>
            {projects.length === 0 && <p className="missing">No projects yet.</p>}
            <div className="corp-grid">
              {projects.map((project, index) => (
                <article key={`${project.title}-${index}`} className="corp-card">
                  <Shot url={project.screenshotUrl} title={project.title || 'Project'} />
                  <h3>{project.title || 'Untitled project'}</h3>
                  {project.description && <p>{project.description}</p>}
                  <TechList items={project.techStack} />
                  <ProjectLinks project={project} />
                </article>
              ))}
            </div>
          </section>
          <section>
            <p className="section-index">02 — Reach</p>
            {preview ? <p className="missing">The contact form appears on the public page.</p> : <ContactForm username={data.username} />}
          </section>
          <footer className="theme-foot"><a href="/">Built with CodeFolio</a></footer>
        </div>
      </div>
    </article>
  );
}
