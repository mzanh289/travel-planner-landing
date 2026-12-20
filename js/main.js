const RELEASES_API = 'https://api.github.com/repos/mzanh289/travel-planner-landing/releases/latest';
const RELEASES_PAGE = 'https://github.com/mzanh289/travel-planner-landing/releases';

const formatSize = (bytes) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return 'Unknown';
  const units = ['B', 'KB', 'MB', 'GB'];
  const unit = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / (1024 ** unit)).toFixed(unit > 1 ? 1 : 0)} ${units[unit]}`;
};

async function updateLatestRelease() {
  const version = document.querySelector('#release-version');
  const date = document.querySelector('#release-date');
  const size = document.querySelector('#release-size');
  const button = document.querySelector('#download-apk');
  const status = document.querySelector('#release-status');
  const indicator = document.querySelector('.release-live');
  if (!version || !date || !size || !button || !status) return;

  button.href = RELEASES_PAGE;
  button.removeAttribute('download');
  try {
    const response = await fetch(RELEASES_API, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(9000),
    });
    if (!response.ok) throw new Error(response.status === 404 ? 'No published release yet.' : `GitHub returned ${response.status}.`);
    const release = await response.json();
    const apk = Array.isArray(release.assets)
      ? release.assets.find((asset) => typeof asset.name === 'string' && asset.name.toLowerCase().endsWith('.apk'))
      : null;
    if (!apk || !apk.browser_download_url) throw new Error('The latest release does not include an APK asset yet.');

    const releaseName = release.name?.trim() || release.tag_name || 'Latest release';
    version.textContent = release.tag_name || releaseName;
    date.textContent = release.published_at
      ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(release.published_at))
      : 'Not provided';
    size.textContent = formatSize(apk.size);
    button.href = apk.browser_download_url;
    button.setAttribute('download', apk.name);
    status.textContent = `${releaseName} · ${release.tag_name || 'tag unavailable'} · Direct download: ${apk.name}`;
    status.classList.remove('is-error');
    indicator?.classList.add('is-ready');
  } catch (error) {
    version.textContent = 'See releases';
    date.textContent = '—';
    size.textContent = '—';
    button.href = RELEASES_PAGE;
    button.removeAttribute('download');
    status.textContent = `${error.name === 'TimeoutError' ? 'Release lookup timed out.' : (error.message || 'Unable to load release information.')} Open the releases page to check manually.`;
    status.classList.add('is-error');
    indicator?.classList.add('is-error');
  }
}

const menuToggle = document.querySelector('.menu-toggle');
const primaryNav = document.querySelector('#primary-nav');
menuToggle?.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!expanded));
  menuToggle.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
  primaryNav?.classList.toggle('is-open', !expanded);
});
primaryNav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  menuToggle?.setAttribute('aria-expanded', 'false');
  menuToggle?.setAttribute('aria-label', 'Open navigation');
  primaryNav.classList.remove('is-open');
}));

document.querySelector('#year').textContent = new Date().getFullYear();
updateLatestRelease();
