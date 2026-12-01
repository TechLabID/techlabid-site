'use strict';
const toggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#primary-navigation');
function closeMenu() {
  navigation.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Open navigation');
}
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  navigation.classList.toggle('open', open);
});
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    toggle.focus();
  }
});
document.addEventListener('click', event => {
  if (!event.target.closest('.header-inner')) closeMenu();
});
window.matchMedia('(min-width: 901px)').addEventListener('change', event => {
  if (event.matches) closeMenu();
});

// Native dialog contains focus; video sources are never loaded before interaction.
const videoDialog = document.querySelector('#video-dialog');
const videoFrame = document.querySelector('#video-frame');
const videoTitle = document.querySelector('#video-dialog-title');
const externalVideo = document.querySelector('#video-external-link');
const videoHelp = document.querySelector('#video-dialog-help');
const fullscreenButton = document.querySelector('.video-fullscreen');
let videoTrigger = null;

document.addEventListener('click', event => {
  const trigger = event.target.closest('.video-trigger');
  if (!trigger || typeof videoDialog.showModal !== 'function') return;
  const embed = new URL(trigger.dataset.embedUrl);
  if (embed.origin !== 'https://www.youtube-nocookie.com' ||
      !/^\/embed\/[A-Za-z0-9_-]{11}$/.test(embed.pathname)) return;
  event.preventDefault();
  closeMenu();
  videoTrigger = trigger;
  videoHelp.textContent = 'Press play to start. If the player is unavailable, open the official demonstration.';
  videoTitle.textContent = trigger.dataset.videoTitle + ' — Demonstration';
  externalVideo.href = trigger.dataset.videoFallback || trigger.href;
  const iframe = document.createElement('iframe');
  iframe.title = trigger.dataset.videoTitle + ' video demonstration';
  iframe.src = embed.href;
  iframe.loading = 'lazy';
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  iframe.allow = 'fullscreen; picture-in-picture; encrypted-media';
  iframe.allowFullscreen = true;
  videoFrame.replaceChildren(iframe);
  document.body.classList.add('video-open');
  videoDialog.showModal();
});

document.querySelector('.video-close').addEventListener('click', () => videoDialog.close());
fullscreenButton.hidden = typeof videoFrame.requestFullscreen !== 'function';
fullscreenButton.addEventListener('click', async () => {
  try {
    await videoFrame.requestFullscreen();
  } catch {
    videoHelp.textContent = 'Fullscreen is unavailable in this browser. The embedded player and official demonstration link remain available.';
  }
});
videoDialog.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const controls = [...videoDialog.querySelectorAll('button:not([hidden]), a[href], iframe')];
  const first = controls[0];
  const last = controls[controls.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});
videoDialog.addEventListener('click', event => {
  if (event.target === videoDialog) videoDialog.close();
});
videoDialog.addEventListener('close', () => {
  videoFrame.replaceChildren();
  document.body.classList.remove('video-open');
  if (videoTrigger?.isConnected) videoTrigger.focus({preventScroll: true});
});

function updateNavigation() {
  const current = location.hash || '#home';
  navigation.querySelectorAll('a:not(.header-cta)').forEach(link => {
    const selected = link.getAttribute('href') === current;
    link.classList.toggle('active', selected);
    if (selected) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('hashchange', updateNavigation);
updateNavigation();
