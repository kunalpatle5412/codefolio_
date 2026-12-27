import { ContactForm, LinkRow, ProMark, ProjectLinks, Shot, SkillGroups, TechList } from './shared';

export default function Minimal({ data, preview }) {
  const profile = data.profile || {};
  const projects = profile.projects || [];
  return (
    <article className="theme theme-minimal">
      <header className="minimal-head">
        <p className="kicker">Portfolio</p>
        <div className="name-line">
          <h1>{profile.name || 'Your name'}</h1>
          <ProMark on={data.isPro} />
        </div>
        {profile.headline && <p className="headline">{profile.headline}</p>}
        <p className="bio">{profile.bio || 'Your bio will appear here.'}</p>
        {profile.location && <p className="meta">{profile.location}</p>}
        <LinkRow socials={profile.socials} resumeUrl={profile.resumeUrl} />
      </header>
      <section>
        <h2>Skills</h2>
        <SkillGroups skills={profile.skills} />
      </section>
      <section>
        <h2>Projects</h2>
        {projects.length === 0 && <p className="missing">No projects yet.</p>}
        <ol className="minimal-projects">
          {projects.map((project, index) => (
            <li key={`${project.title}-${index}`}>
              <Shot url={project.screenshotUrl} title={project.title || 'Project'} />
              <h3>{project.title || 'Untitled project'}</h3>
              {project.description && <p>{project.description}</p>}
              <TechList items={project.techStack} />
              <ProjectLinks project={project} />
            </li>
          ))}
        </ol>
      </section>
      {preview ? <p className="missing">The contact form appears on the public page.</p> : <ContactForm username={data.username} />}
      <footer className="theme-foot"><a href="/">Built with CodeFolio</a></footer>
    </article>
  );
}
