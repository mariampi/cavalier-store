const menuToggle = document.getElementById('menu-toggle');
const mobileMenu = document.getElementById('mobile-menu');

function closeMenu() {
  menuToggle.setAttribute('aria-expanded', 'false');
  mobileMenu.classList.add('hidden');
}

if (menuToggle && mobileMenu) {
  menuToggle.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!expanded));
    mobileMenu.classList.toggle('hidden', expanded);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menuToggle.focus();
    }
  });
}

const contactForm = document.querySelector('form[action^="mailto:"]');
if (contactForm) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const body = `Name: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`;
    window.location.href = `${contactForm.getAttribute('action')}?subject=${encodeURIComponent('Cavalier Store inquiry')}&body=${encodeURIComponent(body)}`;
  });
}

async function loadLatestJournalPost(teaser) {
  try {
    const journalUrl = new URL('journal.html', document.baseURI);
    const response = await fetch(journalUrl);
    if (!response.ok) return;

    const template = document.createElement('template');
    template.innerHTML = await response.text();
    const post = template.content.querySelector('#journal-posts > article:first-of-type');
    const photo = post?.querySelector('img[src]');
    const date = post?.querySelector('time[datetime]');
    const title = post?.querySelector('h2')?.textContent.trim();
    const excerpt = post?.querySelector('[data-journal-excerpt]')?.textContent.trim();
    if (!photo || !date || !title || !excerpt) return;

    const photoUrl = new URL(photo.getAttribute('src'), journalUrl);
    if (photoUrl.origin !== journalUrl.origin) return;

    const image = document.createElement('img');
    image.className = 'block w-full h-auto rounded-md';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.alt = photo.alt;
    image.width = photo.width;
    image.height = photo.height;
    image.src = photoUrl.href;

    const teaserDate = teaser.querySelector('time');
    teaserDate.dateTime = date.dateTime;
    teaserDate.textContent = date.textContent.trim();
    teaser.querySelector('h3').textContent = title;
    teaser.querySelector('p').textContent = excerpt;
    teaser.querySelector('[data-journal-teaser-photo]').append(image);
    teaser.hidden = false;
  } catch {
    return;
  }
}

const latestJournalPost = document.getElementById('latest-journal-post');
if (latestJournalPost) loadLatestJournalPost(latestJournalPost);

const photoZoomDialog = document.getElementById('photo-zoom-dialog');
if (typeof photoZoomDialog?.showModal === 'function') {
  const viewport = document.getElementById('photo-zoom-viewport');
  const level = document.getElementById('photo-zoom-level');
  const value = document.getElementById('photo-zoom-value');
  const photo = document.createElement('img');
  photo.className = 'block h-auto w-full max-w-none';

  const journalTrigger = document.getElementById('journal-photo-zoom-trigger');
  if (journalTrigger) {
    for (const image of document.querySelectorAll('#journal-posts article img[src]')) {
      const trigger = journalTrigger.content.firstElementChild.cloneNode(true);
      trigger.href = image.src;
      trigger.setAttribute('aria-label', 'Enlarge photo: ' + image.alt);
      image.before(trigger);
      trigger.prepend(image);
    }
  }

  for (const trigger of document.querySelectorAll('[data-photo-zoom]')) {
    const source = trigger.querySelector('img');
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      photo.alt = source.alt;
      photo.width = source.naturalWidth || Number(source.getAttribute('width'));
      photo.height = source.naturalHeight || Number(source.getAttribute('height'));
      photo.src = trigger.href;
      photo.style.width = '100%';
      viewport.replaceChildren(photo);
      level.value = '1';
      level.setAttribute('aria-valuetext', '1×');
      value.value = '1×';
      photoZoomDialog.showModal();
      viewport.scrollTo(0, 0);
    });
  }

  level.addEventListener('input', () => {
    if (!photo.offsetWidth || !photo.offsetHeight) return;
    const centerX = (viewport.scrollLeft + viewport.clientWidth / 2) / photo.offsetWidth;
    const centerY = (viewport.scrollTop + viewport.clientHeight / 2) / photo.offsetHeight;
    photo.style.width = `${Number(level.value) * 100}%`;
    const zoomText = `${level.value}×`;
    level.setAttribute('aria-valuetext', zoomText);
    value.value = zoomText;
    viewport.scrollTo(
      centerX * photo.offsetWidth - viewport.clientWidth / 2,
      centerY * photo.offsetHeight - viewport.clientHeight / 2
    );
  });
}

async function refreshHomeStories(grid) {
  try {
    const url=new URL('journal.html',document.baseURI), response=await fetch(url);
    if(!response.ok)return;
    const tpl=document.createElement('template');tpl.innerHTML=await response.text();
    const posts=[...tpl.content.querySelectorAll('#journal-posts > article')].slice(0,6);
    if(!posts.length)return;
    let f=document.createDocumentFragment();
    const el=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt)x.textContent=txt;return x;};
    for(const [i,p] of posts.entries()){
      const photo=p.querySelector('img[src]'),title=p.querySelector('h2 a[href]'),date=p.querySelector('time[datetime]'),excerpt=p.querySelector('[data-journal-excerpt]'),cat=p.querySelector('p');
      if(!photo||!title||!date||!excerpt||!cat)return;
      const link=new URL(title.getAttribute('href'),url),image=new URL(photo.getAttribute('src'),url);
      if(link.origin!==url.origin||image.origin!==url.origin)return;
      const a=el('article',i?'story-card':'story-card story-featured'),pic=el('a','story-photo'),img=el('img'),copy=el('div','story-copy'),meta=el('p','story-kicker',cat.textContent.trim()+' · '),time=el('time','',date.textContent.trim()),h=el('h3'),label=el('a','',title.textContent.trim()),read=el('a','story-link','Read story');
      pic.href=link.href;pic.tabIndex=-1;pic.setAttribute('aria-hidden','true');img.src=image.href;img.alt=photo.alt;img.width=Number(photo.getAttribute('width'));img.height=Number(photo.getAttribute('height'));img.decoding='async';if(i)img.loading='lazy';else img.fetchPriority='high';pic.append(img);
      time.dateTime=date.dateTime;meta.append(time);label.href=link.href;h.append(label);read.href=link.href;copy.append(meta,h,el('p','',excerpt.textContent.trim()),read);a.append(pic,copy);f.append(a);
    }
    grid.replaceChildren(f);
  }catch{}
}
const homeStoryGrid=document.getElementById('home-story-grid');if(homeStoryGrid)refreshHomeStories(homeStoryGrid);
