'use strict';

document.querySelectorAll('[data-gameplay-row]').forEach(row => {
  const clips = [...row.querySelectorAll('.gameplay-clip')];
  const videos = clips.map(clip => clip.querySelector('video'));
  if (!videos.length) return;
  let index = 0;
  const show = (next, continuePlaying) => {
    const previous = videos[index];
    previous.pause();
    index = (next + videos.length) % videos.length;
    clips.forEach((clip, i) => { clip.hidden = i !== index; });
    const video = videos[index];
    video.muted = previous.muted;
    video.volume = previous.volume;
    video.currentTime = 0;
    if (continuePlaying) video.play().catch(() => { /* Keep native Play available if autoplay is blocked. */ });
  };
  const navigate = step => show(index + step, !videos[index].paused && !videos[index].ended);
  const frame = document.createElement('div');
  frame.className = 'gameplay-carousel';
  row.before(frame);
  frame.append(row);
  const button = (label, symbol, step) => {
    const control = document.createElement('button');
    control.type = 'button';
    control.className = 'gameplay-arrow';
    control.textContent = symbol;
    control.setAttribute('aria-label', label);
    control.setAttribute('aria-controls', row.id);
    control.addEventListener('click', () => navigate(step));
    return control;
  };
  frame.prepend(button('Previous video', '‹', -1));
  frame.append(button('Next video', '›', 1));
  row.classList.add('carousel-enabled');
  clips.forEach((clip, i) => { clip.hidden = i !== index; });
  row.addEventListener('keydown', event => {
    if (event.target !== row) return; // Preserve native video seek and volume keys.
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      navigate(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  videos.forEach((video, i) => video.addEventListener('ended', () => {
    if (i === index) show(index + 1, true);
  }));
  videos.forEach(video => video.addEventListener('play', () => {
    if (video !== videos[index]) { video.pause(); return; }
    document.querySelectorAll('[data-gameplay-row] video').forEach(other => { if (other !== video) other.pause(); });
  }));
});

// Without JavaScript the project links remain ordinary anchors and all posts
// remain readable. The tab state is also kept in the URL for direct links.
const tabList = document.querySelector('.project-tabs');
if (tabList) {
  const tabs = [...tabList.querySelectorAll('a')];
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
  const aliases = { rendered_images: 'rendering' };
  const projectFromHash = () => aliases[location.hash.slice(1)] || location.hash.slice(1);
  const select = (id, { focus = false, historyMode } = {}) => {
    const index = tabs.findIndex(tab => tab.hash === `#${id}`);
    if (index < 0) return false;
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    if (focus) tabs[index].focus();
    if (historyMode) history[historyMode](null, '', `#${id}`);
    return true;
  };
  tabList.setAttribute('role', 'tablist');
  tabList.setAttribute('aria-label', 'Projects');
  tabs.forEach((tab, i) => {
    tab.id = `tab-${panels[i].id}`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', tab.id);
    panels[i].tabIndex = 0;
    tab.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(panels[i].id, { historyMode: 'pushState' });
    });
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (i + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      select(panels[next].id, { focus: true, historyMode: 'replaceState' });
    });
  });
  document.documentElement.classList.add('tabs-enabled');
  if (!select(projectFromHash())) select(panels[0].id);
  window.addEventListener('popstate', () => {
    if (!select(projectFromHash())) select(panels[0].id);
  });
  window.addEventListener('hashchange', () => select(projectFromHash()));
}

const lightbox = document.querySelector('#lightbox');
if (lightbox) {
  const items = [...document.querySelectorAll('[data-gallery-image]')];
  const image = lightbox.querySelector('img');
  const title = lightbox.querySelector('h2');
  const count = lightbox.querySelector('.lightbox-count');
  let index = 0;
  const show = next => {
    index = (next + items.length) % items.length;
    const item = items[index];
    image.src = item.dataset.galleryImage;
    image.alt = item.querySelector('img').alt;
    title.textContent = item.dataset.title;
    count.textContent = `${index + 1} of ${items.length}`;
  };
  items.forEach((item, i) => item.addEventListener('click', () => {
    show(i);
    lightbox.showModal();
  }));
  lightbox.querySelector('[data-close]').addEventListener('click', () => lightbox.close());
  lightbox.querySelector('[data-previous]').addEventListener('click', () => show(index - 1));
  lightbox.querySelector('[data-next]').addEventListener('click', () => show(index + 1));
  lightbox.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') { event.preventDefault(); show(index + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); show(index - 1); }
  });
  lightbox.addEventListener('click', event => {
    if (event.target !== lightbox) return;
    const r = lightbox.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) lightbox.close();
  });
}
