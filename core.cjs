const THEMES = ['minimal', 'corporate', 'cyberpunk'];

function publicLink(value) {
  if (value == null || value === '') return null;
  try {
    const u = new URL(value);
    if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password) throw new Error('bad');
    return u.toString();
  } catch {
    throw new Error('Only credential-free HTTP/HTTPS URLs allowed');
  }
}

function themeFor(id) {
  return THEMES.includes(id) ? id : 'minimal';
}

module.exports = { publicLink, themeFor, THEMES };
