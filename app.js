'use strict';
const $ = (q, root = document) => root.querySelector(q);
const $$ = (q, root = document) => [...root.querySelectorAll(q)];
const header = $('.site-header');
const menu = $('.menu-toggle');
function closeMenu() { header.classList.remove('menu-open'); menu.setAttribute('aria-expanded', 'false'); }
menu.addEventListener('click', () => { const open = header.classList.toggle('menu-open'); menu.setAttribute('aria-expanded', String(open)); });
$$('#navigation a').forEach(a => a.addEventListener('click', closeMenu));
addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
addEventListener('resize', () => { if (innerWidth > 600) closeMenu(); });
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(e => e.isIntersecting).sort((a,b) => b.intersectionRatio-a.intersectionRatio)[0];
    if (visible) $$('#navigation a').forEach(a => a.classList.toggle('active', a.hash === '#' + visible.target.id));
  }, { rootMargin: '-15% 0px -55% 0px', threshold: [0,0.2,0.5] });
  $$('#about,#experience,#research,#publications,#contact').forEach(el => observer.observe(el));
}
const demoData = {
  resihmr: { title: 'ResiHMR', label: 'CVPR 2026 · HIGHLIGHT', video: 'assets/public/resihmr-demo.mp4', poster: 'assets/public/resihmr-poster.webp', description: 'Rotating 3D mesh comparison from the ResiHMR project. Residual-limb geometry is recovered from a single image.', source: 'ResiHMR project page', url: 'https://akitaraphael.github.io/ResiHMR/' },
  inclusivevidpose: { title: 'InclusiveVidPose', label: 'ICLR 2026 · VIDEO POSE', video: 'assets/public/inclusivevidpose-demo.mp4', poster: 'assets/public/inclusivevidpose-poster.webp', description: 'Video examples from InclusiveVidPose: pose tracking across movement, residual-limb configurations and assistive devices.', source: 'InclusiveVidPose project page', url: 'https://xiaobaishu0097.github.io/InclusiveVidPose/' },
  multiview: { title: 'Inclusive motion capture', label: 'MANUSCRIPT UNDER REVIEW · MULTI-VIEW MOTION', video: 'assets/multiview-motion-demo.mp4', poster: 'assets/multiview-motion-poster.jpg', description: 'Eight synchronized views with 2D pose overlays. A de-identified lunge sequence from a calibrated multi-camera motion capture study.', source: 'Research demonstration · manuscript under review' },
  taskmetrics: { title: 'Video-based movement assessment', label: 'AQIRP · APPLIED RESEARCH AT UQ', video: 'assets/task-metrics-demo.mp4', poster: 'assets/task-metrics-poster.jpg', description: 'Standing broad jump: synchronized views and pose overlays from a real task assessment. Explore the dashboard for 3D reconstruction, playback and movement metrics.', source: 'Open interactive 3D dashboard', url: 'demos/task-metrics.html' }
};
const dialog = $('#demo-dialog'); const video = $('#demo-video'); let previousFocus;
function openDemo(id) {
  const data = demoData[id]; if (!data) return;
  previousFocus = document.activeElement;
  $('#demo-title').textContent = data.title; $('#demo-label').textContent = data.label;
  $('#demo-description').textContent = data.description; const source = $('#demo-source'); source.replaceChildren();
  if (data.url) source.append(externalLink(data.source, data.url)); else source.textContent = data.source;
  video.src = data.video; video.poster = data.poster; video.muted = true; video.loop = id !== 'inclusivevidpose';
  dialog.showModal(); document.body.classList.add('modal-open'); video.play().catch(() => {});
}
function cleanupDemo() { if (dialog.open) return; video.pause(); video.removeAttribute('src'); video.load(); document.body.classList.remove('modal-open'); if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true }); }
document.addEventListener('click', event => { const button = event.target.closest('[data-demo]'); if (button) openDemo(button.dataset.demo); });
$('#close-demo').addEventListener('click', () => dialog.close()); dialog.addEventListener('close', cleanupDemo);
dialog.addEventListener('click', event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); } });
$$('[data-paper]').forEach(a => { const p = PUBLICATIONS.find(p => p.id === a.dataset.paper); if (p) { a.href = p.paper_url; a.target = '_blank'; a.rel = 'noopener noreferrer'; } });
function externalLink(text, href, className) { const a = document.createElement('a'); a.textContent = text; a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer'; if (className) a.className = className; return a; }
function renderPublications(filter) {
  const entries = PUBLICATIONS.filter(p => filter === 'all' || (filter === 'first' && p.first_author) || (filter === '2026' && p.year === 2026) || (filter === 'earlier' && p.year < 2026));
  const list = $('#publication-list'); list.replaceChildren();
  entries.forEach(p => {
    const article = document.createElement('article'); article.className = 'publication' + (p.thumbnail ? '' : ' no-image'); article.id = 'paper-' + p.id;
    const visual = document.createElement('div'); visual.className = 'pub-visual';
    if (p.thumbnail) { const button = document.createElement('button'); button.type = 'button'; button.className = 'pub-figure'; button.dataset.figure = p.id; button.setAttribute('aria-label', 'Enlarge ' + (p.figure_label || 'Figure 1') + ': ' + p.title); const img = document.createElement('img'); img.src = p.thumbnail; img.alt = p.title + ' — ' + (p.figure_label || 'Figure 1'); img.loading = 'lazy'; button.append(img); visual.append(button); }

    const content = document.createElement('div'); const title = document.createElement('h3'); title.className = 'pub-title'; title.append(externalLink(p.title, p.paper_url));
    const authors = document.createElement('p'); authors.className = 'pub-authors';
    p.authors.forEach((name,i) => { if(i) authors.append(document.createTextNode(', ')); const author=document.createElement(name==='Jiaying Ying'?'strong':'span'); author.textContent=name + (p.equal_contribution.includes(name)?'*':'');authors.append(author); });
    const venue = document.createElement('p'); venue.className='pub-venue'; const label=document.createElement('em'); label.textContent=p.venue+' '+p.year; venue.append(label);
    if(p.distinction || p.status==='Preprint'){const badge=document.createElement('span');badge.className='pub-badge';badge.textContent=p.distinction || 'Preprint';venue.append(badge);}
    const summary=document.createElement('p');summary.className='pub-summary';summary.textContent=p.summary;
    const links=document.createElement('div');links.className='pub-links';links.append(externalLink(p.status==='Preprint'?'arXiv':'Paper',p.paper_url));
    if(p.project_url)links.append(externalLink('Project page',p.project_url));
    if(p.id==='resihmr'||p.id==='inclusivevidpose'){const b=document.createElement('button');b.type='button';b.dataset.demo=p.id;b.textContent='Video';links.append(b);}
    content.append(title,authors,venue,summary,links);article.append(visual,content);list.append(article);
  });
  $('#publication-count').textContent = entries.length + (entries.length === 1 ? ' paper' : ' papers');
  $$('[data-filter]').forEach(button => { const active = button.dataset.filter === filter; button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active)); });
}
$$('[data-filter]').forEach(button => button.addEventListener('click', () => renderPublications(button.dataset.filter)));
renderPublications('all');

const figureDialog = $('#figure-dialog');
let figureFocus;
document.addEventListener('click', event => {
  const button = event.target.closest('[data-figure]');
  if (!button) return;
  const paper = PUBLICATIONS.find(p => p.id === button.dataset.figure);
  if (!paper?.thumbnail) return;
  figureFocus = button;
  $('#figure-title').textContent = paper.title;
  $('#figure-label').textContent = paper.figure_label || 'Figure 1';
  $('#figure-image').src = paper.thumbnail;
  $('#figure-image').alt = paper.title + ' — ' + (paper.figure_label || 'Figure 1');
  $('#figure-paper').href = paper.paper_url;
  figureDialog.showModal();
  document.body.classList.add('modal-open');
});
$('#close-figure').addEventListener('click', () => figureDialog.close());
figureDialog.addEventListener('close', () => {
  document.body.classList.remove('modal-open');
  if (figureFocus?.isConnected) figureFocus.focus({ preventScroll: true });
});
figureDialog.addEventListener('click', event => {
  if (event.target !== figureDialog) return;
  const r = figureDialog.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) figureDialog.close();
});

// Keep only one research demo playing at a time.
const projectVideos = $$('.video-cover video');
[...projectVideos, video].forEach(active => active.addEventListener('play', () => {
  [...projectVideos, video].forEach(other => { if (other !== active) other.pause(); });
}));

const rotationPreview = $('#rotation-preview');
$$('[data-turntable]').forEach(button => button.addEventListener('click', () => {
  rotationPreview.pause();
  const motion = button.dataset.turntable === 'motion';
  rotationPreview.parentElement.classList.toggle('motion-view', motion);
  rotationPreview.src = motion ? 'assets/body-reconstruction-demo.mp4' : 'assets/body-reconstruction/' + button.dataset.turntable + '-turntable.mp4';
  rotationPreview.poster = motion ? 'assets/body-reconstruction-poster.jpg' : 'assets/body-reconstruction/' + button.dataset.turntable + '-turntable.jpg';
  rotationPreview.setAttribute('aria-label', button.dataset.label);
  $$('[data-turntable]').forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
  rotationPreview.load();
  rotationPreview.play().catch(() => {});
}));
