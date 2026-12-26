(() => {
  const gallery = document.querySelector('.reviews-showcase');
  const stage = gallery.querySelector('.review-stage');
  const slides = [...stage.querySelectorAll('.review-slide')];
  const controls = gallery.querySelector('.review-controls');
  const playback = controls.querySelector('[data-action="playback"]');
  const count = controls.querySelector('.review-count');
  const dialog = document.querySelector('#full-review');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let playing = !reducedMotion.matches;
  let visible = false;
  let hovering = false;
  let timer;

  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.inert = i !== current;
      slide.classList.toggle('is-current', i === current);
    });
    count.textContent = String(current + 1).padStart(2, '0') + ' / ' + slides.length;
  }

  function updatePlayback() {
    clearInterval(timer);
    controls.classList.toggle('is-playing', playing);
    playback.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
    count.setAttribute('aria-live', playing ? 'off' : 'polite');
    if (playing && visible && !hovering && !document.hidden && !dialog.open) {
      timer = setInterval(() => show(current + 1), 9000);
    }
  }

  function pause() {
    playing = false;
    updatePlayback();
  }

  function move(step) {
    pause();
    const reading = stage.contains(document.activeElement);
    show(current + step);
    if (reading) slides[current].querySelector('button').focus({ preventScroll: true });
  }

  controls.querySelector('[data-action="previous"]').onclick = () => move(-1);
  controls.querySelector('[data-action="next"]').onclick = () => move(1);
  playback.onclick = () => {
    playing = !playing;
    updatePlayback();
  };
  gallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') move(-1);
    if (event.key === 'ArrowRight') move(1);
  });

  // Allow normal vertical scrolling and pinch zoom while swiping between reviews.
  let start;
  stage.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  stage.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.5)) move(dx < 0 ? 1 : -1);
  });

  stage.addEventListener('click', event => {
    if (!event.target.closest('button, .review-photos')) return;
    pause();
    const slide = slides[current];
    const photo = slide.querySelector('img').cloneNode();
    photo.loading = 'eager';
    const message = slide.querySelector('.review-message').cloneNode(true);
    dialog.querySelector('.review-dialog-body').replaceChildren(message, photo);
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= 0.4;
    updatePlayback();
  }, { threshold: 0.4 }).observe(stage);
  document.addEventListener('visibilitychange', updatePlayback);
  reducedMotion.addEventListener('change', pause);
  gallery.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible') && event.target !== playback) pause();
  });
  stage.addEventListener('mouseenter', () => { hovering = true; updatePlayback(); });
  stage.addEventListener('mouseleave', () => { hovering = false; updatePlayback(); });

  show(0);
  gallery.classList.add('has-carousel');
  gallery.setAttribute('aria-roledescription', 'carousel');
  controls.hidden = false;
  updatePlayback();
})();
