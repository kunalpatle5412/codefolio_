function appHostSet() {
  const extra = String(process.env.APP_HOSTS || '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return new Set(['localhost', '127.0.0.1', '::1', ...extra]);
}

function hostOnly(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, '')
    .replace(/\.$/, '');
}

function isAppHost(value) {
  return appHostSet().has(hostOnly(value));
}

module.exports = { appHostSet, hostOnly, isAppHost };
