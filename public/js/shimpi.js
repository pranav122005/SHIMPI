(() => {
  const toggle = document.querySelector('.shimpi-nav__toggle');
  const navigation = document.querySelector('.shimpi-nav__links');
  if (toggle && navigation) toggle.addEventListener('click', () => { const open = navigation.classList.toggle('is-open'); toggle.setAttribute('aria-expanded', String(open)); toggle.textContent = open ? 'CLOSE' : 'MENU'; });
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = document.querySelectorAll('.hero, .section-heading, .product-card, .feature-box, .stat-card, .card, .order-card, .admin-link-card, .home-reveal');
  if (reduced || !('IntersectionObserver' in window)) { items.forEach((item) => item.classList.add('visible')); return; }
  items.forEach((item) => item.classList.add('reveal'));
  const observer = new IntersectionObserver((entries, activeObserver) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('visible'); activeObserver.unobserve(entry.target); } }), { threshold: .08 });
  items.forEach((item) => observer.observe(item));

  const story = document.querySelector('.cinematic-story');
  const film = story && story.querySelector('.cinematic-story__video');
  if (!story || !film) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stages = [...story.querySelectorAll('.cinematic-story__stage')];
  const thresholds = [.15, .35, .5, .65, .8, .92];
  let duration = 0;
  let targetTime = 0;
  let targetProgress = 0;
  let framePending = false;
  film.addEventListener('loadedmetadata', () => { duration = film.duration || 0; updateStory(); });
  film.addEventListener('error', () => story.classList.add('is-fallback'));

  const setStage = (progress) => {
    const stageIndex = thresholds.findIndex((threshold) => progress < threshold);
    const index = stageIndex === -1 ? 6 : stageIndex;
    stages.forEach((stage, currentIndex) => stage.classList.toggle('is-active', currentIndex === index));
  };
  const renderFilm = () => {
    framePending = false;
    if (!duration || reducedMotion) return;
    if (targetProgress >= .999) { film.currentTime = duration; return; }
    const difference = targetTime - film.currentTime;
    if (Math.abs(difference) < .012) return;
    const nextTime = targetProgress >= .999 ? duration : film.currentTime + (difference * .18);
    film.currentTime = Math.min(duration, Math.max(0, nextTime));
    framePending = true;
    requestAnimationFrame(renderFilm);
  };
  const updateStory = () => {
    if (reducedMotion) return;
    const rectangle = story.getBoundingClientRect();
    const scrollDistance = Math.max(1, story.offsetHeight - window.innerHeight);
    targetProgress = Math.max(0, Math.min(1, -rectangle.top / scrollDistance));
    targetTime = duration * targetProgress;
    story.classList.toggle('is-scrolling', targetProgress > .02);
    setStage(targetProgress);
    if (!framePending) { framePending = true; requestAnimationFrame(renderFilm); }
  };
  window.addEventListener('scroll', updateStory, { passive:true });
  window.addEventListener('resize', updateStory);
  if (film.readyState >= 1) duration = film.duration || 0;
  updateStory();
})();
