import { Helmet } from 'react-helmet-async';

export default function Seo({ title, description }) {
  const text = (description || 'Build a developer portfolio without starting from a blank stylesheet.')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160);
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={text} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={text} />
    </Helmet>
  );
}
