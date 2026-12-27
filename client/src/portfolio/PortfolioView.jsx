import Minimal from './Minimal';
import Corporate from './Corporate';
import Cyberpunk from './Cyberpunk';

const templateMap = {
  minimal: Minimal,
  corporate: Corporate,
  cyberpunk: Cyberpunk,
};

export default function PortfolioView({ data, preview = false }) {
  const Layout = templateMap[data?.templateId] || Minimal;
  return <Layout data={data || { profile: {} }} preview={preview} />;
}

export { templateMap };
