{
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hero: nine motions between one start and one goal, with play, scrub and task controls.
  const video = document.getElementById('motions');
  const play = document.getElementById('play');
  const scrub = document.getElementById('scrub');
  const tasks = [...document.querySelectorAll('[data-task]')];

  const label = () => { play.textContent = video.paused ? 'Play' : 'Pause'; };
  const start = () => video.play().catch(label);
  video.addEventListener('play', label);
  video.addEventListener('pause', label);
  video.addEventListener('timeupdate', () => {
    if (video.duration && !video.paused) scrub.value = video.currentTime / video.duration * 100;
  });
  play.addEventListener('click', () => video.paused ? start() : video.pause());
  scrub.addEventListener('input', () => {
    video.pause();
    if (video.duration) video.currentTime = scrub.value / 100 * (video.duration - 0.05);
  });
  for (const button of tasks) button.addEventListener('click', () => {
    for (const b of tasks) b.setAttribute('aria-pressed', b === button);
    video.poster = `assets/media/gauss-${button.dataset.task}.jpg`;
    video.src = `assets/media/gauss-${button.dataset.task}.mp4`;
    scrub.value = 0;
    if (!still) start();
  });
  if (!still) start();
  label();

  // Research clips load and play only while on screen, unless the visitor paused them.
  const clips = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) target.pause();
      else if (!still && !target.dataset.stopped) target.play().catch(() => {});
    }
  }, { threshold: 0.35 });
  for (const clip of document.querySelectorAll('video.clip')) {
    const button = clip.nextElementSibling;
    const sync = () => { button.textContent = clip.paused ? 'Play' : 'Pause'; };
    clip.addEventListener('play', sync);
    clip.addEventListener('pause', sync);
    button.addEventListener('click', () => {
      if (clip.paused) { delete clip.dataset.stopped; clip.play().catch(sync); }
      else { clip.dataset.stopped = '1'; clip.pause(); }
    });
    clips.observe(clip);
  }

  document.getElementById('year').textContent = new Date().getFullYear();
}
