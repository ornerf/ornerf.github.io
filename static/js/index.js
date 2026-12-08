const picker = document.querySelector('#scene-picker');
const methods = document.querySelector('#methods');
const methodsControl = document.querySelector('#methods-control');
const slider = document.querySelector('#comparison-frame');
const count = document.querySelector('#frame-count');
const status = document.querySelector('#frame-status');
const scenes = document.querySelectorAll('.scene-grid');

// All clips share a 120-frame camera path at 30 fps.
const frameCount = Number(slider.max) + 1;
let active = [];
let requested = false;
let rangeSupport;
const sources = new Map();

function releaseClip(video) {
  const source = sources.get(video);
  if (!source) return;
  sources.delete(video);
  source.controller.abort();
  video.removeAttribute('src');
  video.load();
  if (source.objectURL) URL.revokeObjectURL(source.objectURL);
}

async function prepareClip(video) {
  if (sources.has(video)) return;
  const source = { controller: new AbortController() };
  sources.set(video, source);
  try {
    const url = video.dataset.src;
    // Static preview servers may return the whole MP4 for every range request.
    rangeSupport ??= fetch(url, { method: 'HEAD' })
      .then(response => response.headers.get('Accept-Ranges') === 'bytes')
      .catch(() => false);
    const canSeek = await rangeSupport;
    if (source.controller.signal.aborted) return;
    if (!canSeek) {
      const response = await fetch(url, { signal: source.controller.signal });
      if (!response.ok) throw new Error('Clip unavailable');
      const blob = await response.blob();
      if (source.controller.signal.aborted) return;
      source.objectURL = URL.createObjectURL(blob);
    }
    video.preload = 'auto';
    video.src = source.objectURL || url;
  } catch {
    if (source.controller.signal.aborted) return;
    releaseClip(video);
    status.textContent = 'A clip could not load. Move the slider to retry.';
  }
}

function showFrame(video) {
  if (!requested || !active.includes(video) || !video.duration || video.seeking) return;
  // Seek inside the requested frame to avoid rounding onto an adjacent frame.
  const target = (slider.valueAsNumber + 0.5) * video.duration / frameCount;
  if (Math.abs(video.currentTime - target) > video.duration / frameCount / 4) {
    video.currentTime = target;
  }
}

function renderFrame() {
  const number = slider.valueAsNumber + 1;
  count.value = number + ' / ' + frameCount;
  slider.setAttribute('aria-valuetext', 'Frame ' + number + ' of ' + frameCount);
  if (!requested) return;
  for (const video of active) {
    prepareClip(video);
    showFrame(video);
  }
}

function selectGroup(reset) {
  const scene = document.getElementById('scene-' + picker.value);
  scenes.forEach(item => { item.hidden = item !== scene; });
  methodsControl.hidden = !scene.querySelector('[data-method]');
  scene.querySelectorAll('[data-method]').forEach(item => { item.hidden = !methods.checked; });
  const next = Array.from(scene.querySelectorAll('figure:not([hidden]) video'));
  for (const video of active) {
    if (!next.includes(video)) releaseClip(video);
  }
  active = next;
  for (const video of active) {
    if (video.dataset.poster) {
      video.poster = video.dataset.poster;
      delete video.dataset.poster;
    }
  }
  if (reset) {
    requested = false;
    slider.value = '0';
  }
  status.textContent = '';
  renderFrame();
}

for (const video of document.querySelectorAll('.scene-grid video')) {
  video.addEventListener('loadedmetadata', () => showFrame(video));
  // A drag can advance several frames while the decoder finishes a seek.
  video.addEventListener('seeked', () => showFrame(video));
  video.addEventListener('error', () => {
    if (!active.includes(video) || !video.error) return;
    releaseClip(video);
    status.textContent = 'A clip could not load. Move the slider to retry.';
  });
}

slider.addEventListener('input', () => {
  requested = true;
  status.textContent = '';
  renderFrame();
});
picker.addEventListener('change', () => selectGroup(true));
methods.addEventListener('change', () => selectGroup(false));
selectGroup(true);
