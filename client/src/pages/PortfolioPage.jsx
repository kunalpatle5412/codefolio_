import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import Seo from '../components/Seo';
import PortfolioView from '../portfolio/PortfolioView';

function Unavailable({ title, heading, body }) {
  return (
    <main id="main" className="missing-page">
      <Seo title={title} description={heading} />
      <p className="eyebrow">404</p>
      <h1>{heading}</h1>
      <p>{body}</p>
      <Link to="/">Back to CodeFolio</Link>
    </main>
  );
}

export default function PortfolioPage() {
  const { username: raw = '' } = useParams();
  const [search] = useSearchParams();
  const username = raw.toLowerCase();
  const simulatedHost = search.get('simulatedHost');
  const [state, setState] = useState({ loading: true, error: '', portfolio: null });

  useEffect(() => {
    let active = true;
    setState({ loading: true, error: '', portfolio: null });
    api.portfolio(username)
      .then((data) => {
        if (active) setState({ loading: false, error: '', portfolio: data.portfolio });
      })
      .catch((err) => {
        if (active) setState({ loading: false, error: err.message, portfolio: null });
      });
    return () => {
      active = false;
    };
  }, [username]);

  if (state.loading) return <p className="page-status">Loading portfolio…</p>;
  if (state.error || !state.portfolio) {
    return (
      <Unavailable
        title="Portfolio not found | CodeFolio"
        heading="This portfolio is not available."
        body="It may be unpublished, or the username may be wrong."
      />
    );
  }

  const portfolio = state.portfolio;
  const showSim = Boolean(
    simulatedHost && portfolio.customDomain && simulatedHost.toLowerCase() === portfolio.customDomain.toLowerCase(),
  );
  const name = portfolio.profile.name || portfolio.username;
  return (
    <main id="main" className="public-shell">
      <Seo title={`${name} | CodeFolio`} description={portfolio.profile.bio || portfolio.profile.headline} />
      {showSim && (
        <div className="sim-banner" role="status">
          Simulated custom domain: {simulatedHost}. This is a labelled redirect, not real custom-domain hosting or TLS for that hostname.
        </div>
      )}
      <PortfolioView data={portfolio} />
    </main>
  );
}

export function SimulatedDomainPage() {
  const { host: raw = '' } = useParams();
  const host = decodeURIComponent(raw).toLowerCase();
  const [state, setState] = useState({ loading: true, error: '', portfolio: null });

  useEffect(() => {
    let active = true;
    setState({ loading: true, error: '', portfolio: null });
    api.simulatedHost(host)
      .then((data) => {
        if (active) setState({ loading: false, error: '', portfolio: data.portfolio });
      })
      .catch((err) => {
        if (active) setState({ loading: false, error: err.message, portfolio: null });
      });
    return () => {
      active = false;
    };
  }, [host]);

  if (state.loading) return <p className="page-status">Checking simulated domain…</p>;
  if (state.error || !state.portfolio) {
    return (
      <Unavailable
        title="Domain not verified | CodeFolio"
        heading="This simulated domain is not available."
        body="The host needs a Pro account and a verified mapping. This page does not look up real DNS."
      />
    );
  }

  const portfolio = state.portfolio;
  const name = portfolio.profile.name || portfolio.username;
  return (
    <main id="main" className="public-shell">
      <Seo title={`${name} | CodeFolio`} description={portfolio.profile.bio || portfolio.profile.headline} />
      <div className="sim-banner" role="status">
        Simulated custom domain: {host}. CodeFolio is not serving this hostname as a real vhost. The mapping is a labelled demo of a verified host record.
      </div>
      <PortfolioView data={portfolio} />
    </main>
  );
}
