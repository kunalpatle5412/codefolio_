import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { api } from '../api';
import { useAuth } from '../auth';
import Seo from '../components/Seo';

function AuthShell({ title, lede, children, footer }) {
  return (
    <main id="main" className="auth-page">
      <Seo title={`${title} | CodeFolio`} description={lede} />
      <section className="auth-story" aria-label="CodeFolio overview">
        <Link className="logo auth-logo" to="/">CodeFolio</Link>
        <div>
          <p className="eyebrow">Your work, presented clearly</p>
          <h2>Build the portfolio you would send to a great team.</h2>
          <p>Choose a theme, add the details that matter, and publish when it is ready.</p>
        </div>
      </section>
      <section className="auth-form-side">
        <Link className="mobile-auth-logo logo" to="/">CodeFolio</Link>
        <div className="auth-card">
          <p className="auth-step">CodeFolio account</p>
          <h1>{title}</h1>
          <p className="auth-lede">{lede}</p>
          {children}
          <p className="auth-footer">{footer}</p>
        </div>
      </section>
    </main>
  );
}

export function LoginPage() {
  const { user, loading, setUser } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ mode: 'onBlur' });
  const [error, setError] = useState('');
  if (!loading && user) return <Navigate to="/dashboard" replace />;

  async function onSubmit(values) {
    setError('');
    try {
      const data = await api.login(values);
      setUser(data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <AuthShell
      title="Log in"
      lede="Open the studio for your portfolio."
      footer={<>New here? <Link to="/register">Create an account</Link></>}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <label>Email<input type="email" autoComplete="email" {...register('email', { required: 'Enter your email address.' })} /></label>
        {errors.email && <p className="field-error">{errors.email.message}</p>}
        <label>Password<input type="password" autoComplete="current-password" {...register('password', { required: 'Enter your password.' })} /></label>
        {errors.password && <p className="field-error">{errors.password.message}</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Logging in…' : 'Log in'}</button>
      </form>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { user, loading, setUser } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ mode: 'onBlur' });
  const [error, setError] = useState('');
  if (!loading && user) return <Navigate to="/dashboard" replace />;

  async function onSubmit(values) {
    setError('');
    try {
      const data = await api.register(values);
      setUser(data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <AuthShell
      title="Create your CodeFolio"
      lede="You get a private draft first. Nothing is public until you publish."
      footer={<>Already have an account? <Link to="/login">Log in</Link></>}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <label>Name<input autoComplete="name" {...register('name', { required: 'Enter your name.' })} /></label>
        {errors.name && <p className="field-error">{errors.name.message}</p>}
        <label>Username<input autoComplete="username" {...register('username', { required: 'Choose a username.', pattern: { value: /^[a-z0-9](?:[a-z0-9-]{1,22}[a-z0-9])$/, message: 'Use 3–24 letters, numbers, or hyphens.' } })} /></label>
        {errors.username && <p className="field-error">{errors.username.message}</p>}
        <label>Email<input type="email" autoComplete="email" {...register('email', { required: 'Enter your email address.' })} /></label>
        {errors.email && <p className="field-error">{errors.email.message}</p>}
        <label>Password<input type="password" autoComplete="new-password" {...register('password', { required: 'Create a password.', minLength: { value: 8, message: 'Use at least 8 characters.' }, maxLength: { value: 72, message: 'Use 72 characters or fewer.' } })} /></label>
        {errors.password && <p className="field-error">{errors.password.message}</p>}
        <p className="hint">Usernames are 3–24 letters, numbers, or hyphens.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Creating account…' : 'Create account'}</button>
      </form>
    </AuthShell>
  );
}
