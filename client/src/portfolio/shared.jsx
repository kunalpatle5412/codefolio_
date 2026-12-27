import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { api } from '../api';
import { safeUrl } from './safeUrl';

const SOCIALS = [
  ['github', 'GitHub'],
  ['linkedin', 'LinkedIn'],
  ['twitter', 'X'],
  ['website', 'Website'],
];

export function ProMark({ on }) {
  if (!on) return null;
  return <span className="pro-mark">Pro</span>;
}

export function Shot({ url, title }) {
  const [failed, setFailed] = useState(false);
  const href = safeUrl(url);
  if (!href || failed) {
    return (
      <div className="shot shot-empty" role="img" aria-label="No screenshot provided">
        <span>No screenshot</span>
      </div>
    );
  }
  return (
    <img
      className="shot"
      src={href}
      alt={`${title} screenshot`}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

export function ExternalLink({ href, children }) {
  const safe = safeUrl(href);
  if (!safe) return null;
  return (
    <a href={safe} target="_blank" rel="noreferrer noopener">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export function LinkRow({ socials = {}, resumeUrl }) {
  const links = SOCIALS
    .map(([key, label]) => ({ label, href: socials[key] }))
    .filter((item) => safeUrl(item.href));
  const resume = safeUrl(resumeUrl);
  return (
    <div className="link-row">
      {links.map((item) => (
        <ExternalLink key={item.label} href={item.href}>{item.label}</ExternalLink>
      ))}
      {resume ? <ExternalLink href={resume}>Resume</ExternalLink> : <span className="missing">Resume not added</span>}
      {links.length === 0 && !resume && <span className="missing">No social links yet</span>}
    </div>
  );
}

export function SkillGroups({ skills = {} }) {
  const groups = [
    ['Frontend', skills.frontend],
    ['Backend', skills.backend],
    ['DevOps', skills.devops],
  ].filter(([, items]) => Array.isArray(items) && items.length > 0);
  if (!groups.length) return <p className="missing">Skills not added yet.</p>;
  return (
    <div className="skill-groups">
      {groups.map(([label, items]) => (
        <section key={label}>
          <h3>{label}</h3>
          <ul>
            {items.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function TechList({ items = [] }) {
  if (!items.length) return null;
  return (
    <ul className="tech-list">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}

export function ProjectLinks({ project }) {
  return (
    <div className="link-row">
      <ExternalLink href={project.repoUrl}>Repository</ExternalLink>
      <ExternalLink href={project.liveUrl}>Live site</ExternalLink>
      {!safeUrl(project.repoUrl) && !safeUrl(project.liveUrl) && <span className="missing">No project links yet</span>}
    </div>
  );
}

export function ContactForm({ username }) {
  const { register, handleSubmit, reset, watch, formState: { isSubmitting } } = useForm({ defaultValues: { consent: false, company: '', name: '', email: '', message: '' } });
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const message = watch('message') || '';

  async function onSubmit(values) {
    setError('');
    setResult(null);
    if (!values.name?.trim() || !values.email?.trim() || !values.message?.trim()) {
      setError('Name, email, and message are required.');
      return;
    }
    if (values.consent !== true) {
      setError('Consent is required before sending a message.');
      return;
    }
    try {
      const data = await api.contact(username, {
        name: values.name,
        email: values.email,
        message: values.message,
        consent: values.consent === true,
        company: values.company,
      });
      setResult(data);
      reset({ consent: false, company: '' });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <h2>Contact</h2>
      <p className="lede">Your message goes to the owner through CodeFolio. Their email address stays hidden.</p>
      <div className="hp" aria-hidden="true">
        <label>
          Company
          <input tabIndex={-1} autoComplete="off" {...register('company')} />
        </label>
      </div>
      <label>
        Name
        <input {...register('name')} autoComplete="name" />
      </label>
      <label>
        Email
        <input {...register('email')} type="email" autoComplete="email" />
      </label>
      <label>
        <span className="field-heading"><span>Message</span><small>{message.length}/2000</small></span>
        <textarea {...register('message')} rows={5} maxLength={2000} />
      </label>
      <label className="check">
        <input type="checkbox" {...register('consent')} />
        <span>I agree to send this message to the portfolio owner.</span>
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      {result && (
        <p className="form-ok" role="status">
          {result.delivered
            ? 'Message sent to the portfolio owner.'
            : 'Message queued on this server. Email delivery is not configured, so it was not sent to a real inbox.'}
        </p>
      )}
      <button className="send" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Sending…' : 'Send message'}</button>
    </form>
  );
}
