import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { api } from '../api';
import Seo from '../components/Seo';
import PortfolioView from '../portfolio/PortfolioView';

const THEMES = [
  { id: 'minimal', name: 'Minimal', text: 'Light page, single column, grouped skills.' },
  { id: 'corporate', name: 'Corporate', text: 'Split profile panel and project cards.' },
  { id: 'cyberpunk', name: 'Cyberpunk', text: 'Dark terminal layout with a project index.' },
];

function userToForm(user) {
  return {
    username: user.username || '',
    name: user.name || '',
    headline: user.headline || '',
    bio: user.bio || '',
    location: user.location || '',
    resumeUrl: user.resumeUrl || '',
    templateId: ['minimal', 'corporate', 'cyberpunk'].includes(user.templateId) ? user.templateId : 'minimal',
    socials: {
      github: user.socials?.github || '',
      linkedin: user.socials?.linkedin || '',
      twitter: user.socials?.twitter || '',
      website: user.socials?.website || '',
    },
    skills: {
      frontend: user.skills?.frontend || [],
      backend: user.skills?.backend || [],
      devops: user.skills?.devops || [],
    },
    projects: (user.projects || []).map((project) => ({
      title: project.title || '',
      description: project.description || '',
      techStack: project.techStack || [],
      repoUrl: project.repoUrl || '',
      liveUrl: project.liveUrl || '',
      screenshotUrl: project.screenshotUrl || '',
    })),
  };
}

function prepare(values) {
  const projects = (values.projects || []).filter((project) => {
    const filled = [project.title, project.description, project.repoUrl, project.liveUrl, project.screenshotUrl]
      .some((value) => String(value || '').trim());
    return filled || (project.techStack || []).length > 0;
  });
  if (projects.some((project) => !String(project.title || '').trim())) {
    throw new Error('Every project needs a title, or remove the unfinished one.');
  }
  return { ...values, projects };
}

function TagList({ label, values, onChange, max = 16 }) {
  const [draft, setDraft] = useState('');
  function add(raw) {
    const next = [...values];
    for (const part of String(raw).split(',')) {
      const tag = part.trim();
      if (!tag || tag.length > 32 || next.includes(tag) || next.length >= max) continue;
      next.push(tag);
    }
    onChange(next);
    setDraft('');
  }
  return (
    <div className="field">
      <span className="label">{label}</span>
      <div className="tag-list">
        {values.map((tag) => (
          <button type="button" key={tag} className="tag" onClick={() => onChange(values.filter((item) => item !== tag))}>
            {tag}
            <span aria-hidden="true"> ×</span>
            <span className="sr-only">Remove {tag}</span>
          </button>
        ))}
      </div>
      <input
        aria-label={label}
        value={draft}
        placeholder="Type a tag and press Enter"
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ',') {
            event.preventDefault();
            add(draft);
          }
        }}
      />
    </div>
  );
}

function ProSection({ user, onUser }) {
  const [host, setHost] = useState(user.customDomain?.host || '');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function run(action) {
    setError('');
    setMessage('');
    try {
      const data = await action();
      onUser(data.user);
      setMessage('Saved.');
      return data.user;
    } catch (err) {
      setError(err.message);
      return null;
    }
  }

  return (
    <section className="pro-panel">
      <h2>Pro and custom domain</h2>
      <p className="hint">Lab switch only. This is not a payment and does not bill anyone. Pro is stored on the server, not taken from the browser as proof.</p>
      <button className="btn btn-ghost" type="button" onClick={() => run(() => api.plan(!user.isPro))}>
        {user.isPro ? 'Turn off lab Pro' : 'Enable lab Pro'}
      </button>
      {user.isPro && (
        <div className="domain-box">
          <label>
            Domain
            <input value={host} onChange={(event) => setHost(event.target.value)} placeholder="portfolio.example.com" />
          </label>
          <div className="row-actions">
            <button className="btn" type="button" onClick={() => run(() => api.setDomain(host))}>Save domain</button>
            {user.customDomain?.host && (
              <button className="btn btn-ghost" type="button" onClick={() => run(() => api.clearDomain())}>Remove</button>
            )}
          </div>
          {user.customDomain?.host && !user.customDomain.verified && (
            <div>
              <p>Add a TXT record named <code>cf-verify</code> with this token, then run the simulated check. No real DNS query is made.</p>
              <code className="token">{user.customDomain.token}</code>
              <button
                className="btn"
                type="button"
                onClick={() => run(() => api.verifyDomain(user.customDomain.token))}
              >
                Run simulated check
              </button>
            </div>
          )}
          {user.customDomain?.verified && (
            <p>
              Verified for this lab: <Link to={`/simulate/${user.customDomain.host}`}>{user.customDomain.host}</Link>
            </p>
          )}
        </div>
      )}
      {message && <p className="form-ok" role="status">{message}</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
    </section>
  );
}

export default function Dashboard({ user, onUser, onLogout }) {
  const navigate = useNavigate();
  const form = useForm({ defaultValues: userToForm(user) });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'projects' });
  const values = form.watch();
  const [pane, setPane] = useState('edit');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const previewData = {
    username: values.username,
    templateId: values.templateId,
    isPro: user.isPro,
    customDomain: user.customDomain?.verified ? user.customDomain.host : null,
    profile: {
      name: values.name,
      headline: values.headline,
      bio: values.bio,
      location: values.location,
      socials: values.socials,
      resumeUrl: values.resumeUrl,
      skills: values.skills,
      projects: values.projects,
    },
  };

  async function persist(publishAfter) {
    setBusy(true);
    setError('');
    setStatus('');
    try {
      const saved = await api.save(prepare(form.getValues()));
      onUser(saved.user);
      form.reset(userToForm(saved.user));
      if (!publishAfter) {
        setStatus('Draft saved. The public page is unchanged until you publish.');
        return;
      }
      const published = await api.publish();
      onUser(published.user);
      setStatus(`Published at /${published.user.username}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function unpublish() {
    setBusy(true);
    setError('');
    try {
      const data = await api.unpublish();
      onUser(data.user);
      setStatus('Unpublished. The vanity URL no longer serves this portfolio.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Seo title="Studio | CodeFolio" description="Edit your CodeFolio draft." />
      <a className="skip" href="#main">Skip to content</a>
      <header className="nav studio-nav">
        <Link className="logo" to="/">CodeFolio</Link>
        <nav>
          {user.published && <a className="btn btn-ghost" href={`/u/${user.username}`} target="_blank" rel="noreferrer">View live portfolio</a>}
          <span className="studio-account" title={user.email}>{user.name || user.username}</span>
          <button className="btn btn-ghost" type="button" onClick={async () => { await onLogout(); navigate('/'); }}>Log out</button>
        </nav>
      </header>
      <main id="main" className="studio">
        <div className="studio-intro">
          <h1>Studio</h1>
          <p>{user.published ? `Live at /${user.username}` : 'This draft is private until you publish.'}</p>
        </div>
        <div className="pane-switch" role="tablist" aria-label="Studio panes">
          <button type="button" aria-pressed={pane === 'edit'} onClick={() => setPane('edit')}>Edit</button>
          <button type="button" aria-pressed={pane === 'preview'} onClick={() => setPane('preview')}>Preview</button>
        </div>
        <div className={`dash pane-${pane}`}>
          <div className="editor-column">
            <form onSubmit={form.handleSubmit(() => persist(false))}>
              <div className="row-actions sticky-actions">
                <button className="btn" type="submit" disabled={busy}>Save draft</button>
                <button className="btn btn-dark" type="button" disabled={busy} onClick={() => persist(true)}>Publish</button>
                {user.published && <button className="btn btn-ghost" type="button" disabled={busy} onClick={unpublish}>Unpublish</button>}
              </div>
              {status && <p className="form-ok" role="status">{status}</p>}
              {error && <p className="form-error" role="alert">{error}</p>}

              <fieldset>
                <legend>Profile</legend>
                <label>Name<input {...form.register('name')} /></label>
                <label>Username<input {...form.register('username')} /></label>
                <label>Headline<input {...form.register('headline')} /></label>
                <label>Location<input {...form.register('location')} /></label>
                <label>Bio<textarea rows={5} maxLength={500} {...form.register('bio')} /></label>
                <label>Resume URL<input {...form.register('resumeUrl')} placeholder="https://" /></label>
              </fieldset>

              <fieldset>
                <legend>Social links</legend>
                <label>GitHub<input {...form.register('socials.github')} placeholder="https://" /></label>
                <label>LinkedIn<input {...form.register('socials.linkedin')} placeholder="https://" /></label>
                <label>X<input {...form.register('socials.twitter')} placeholder="https://" /></label>
                <label>Website<input {...form.register('socials.website')} placeholder="https://" /></label>
              </fieldset>

              <fieldset>
                <legend>Skills</legend>
                {['frontend', 'backend', 'devops'].map((key) => (
                  <Controller
                    key={key}
                    name={`skills.${key}`}
                    control={form.control}
                    render={({ field }) => (
                      <TagList
                        label={key === 'devops' ? 'DevOps' : key[0].toUpperCase() + key.slice(1)}
                        values={field.value || []}
                        onChange={field.onChange}
                      />
                    )}
                  />
                ))}
              </fieldset>

              <fieldset>
                <legend>Projects</legend>
                {fields.map((field, index) => (
                  <div className="project-editor" key={field.id}>
                    <div className="row-actions">
                      <h3>Project {index + 1}</h3>
                      <button className="btn btn-ghost" type="button" onClick={() => remove(index)}>Remove</button>
                    </div>
                    <label>Title<input {...form.register(`projects.${index}.title`)} /></label>
                    <label>Description<textarea rows={3} {...form.register(`projects.${index}.description`)} /></label>
                    <Controller
                      name={`projects.${index}.techStack`}
                      control={form.control}
                      render={({ field: tech }) => (
                        <TagList label="Tech stack" max={12} values={tech.value || []} onChange={tech.onChange} />
                      )}
                    />
                    <label>Repository<input {...form.register(`projects.${index}.repoUrl`)} placeholder="https://" /></label>
                    <label>Live site<input {...form.register(`projects.${index}.liveUrl`)} placeholder="https://" /></label>
                    <label>Screenshot URL<input {...form.register(`projects.${index}.screenshotUrl`)} placeholder="https://" /></label>
                  </div>
                ))}
                <button
                  className="btn btn-ghost"
                  type="button"
                  onClick={() => append({ title: '', description: '', techStack: [], repoUrl: '', liveUrl: '', screenshotUrl: '' })}
                >
                  Add a project
                </button>
              </fieldset>

              <fieldset>
                <legend>Theme</legend>
                <div className="theme-picker">
                  {THEMES.map((theme) => (
                    <label key={theme.id} className={values.templateId === theme.id ? 'picked' : ''}>
                      <input type="radio" value={theme.id} {...form.register('templateId')} />
                      <strong>{theme.name}</strong>
                      <span>{theme.text}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </form>
            <ProSection user={user} onUser={onUser} />
          </div>
          <aside className="preview-column">
            <div className="preview-chrome">
              <span>Live preview</span>
              <span>{values.templateId}</span>
            </div>
            <div className="preview-body">
              <PortfolioView data={previewData} preview />
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}
