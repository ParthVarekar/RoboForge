function showStartupError() {
  const loading = document.querySelector('.rf-boot-loading');
  const error = document.querySelector('.rf-boot-error');
  if (!loading || !error) return;
  loading.hidden = true;
  error.hidden = false;
  error.querySelector('h1')?.focus();
}

window.addEventListener('error', (event) => {
  if (event.target === window || event.target?.type === 'module') showStartupError();
}, true);
window.addEventListener('unhandledrejection', showStartupError);

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('retry-startup')?.addEventListener('click', () => window.location.reload());
});
