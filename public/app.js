const app = document.getElementById('app');

const api = async (path, options = {}) => {
  const response = await fetch('/api' + path, {
    headers: { 'content-type': 'application/json' },
    ...options
  });
  const data = await response.json().catch(() => ({ error: 'Something went wrong.' }));
  if (!response.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
};

const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

const dateText = value => {
  try { return new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }); }
  catch { return ''; }
};

function toast(message) {
  let element = document.querySelector('.toast');
  if (!element) {
    element = document.createElement('div');
    element.className = 'toast';
    document.body.appendChild(element);
  }
  element.textContent = message;
  element.classList.add('show');
  setTimeout(() => element.classList.remove('show'), 2400);
}

function home() {
  app.innerHTML = `
    <section class="hero">
      <div>
        <div class="eyebrow">A song can say what words can't</div>
        <h1>Send a song.<br>Say what you <em>feel.</em></h1>
        <p class="hero-copy">Choose a song, leave someone a message, and send them a little moment they'll remember.</p>
        <div class="actions">
          <a class="btn btn-primary" href="#create">Send a Songmail ♡</a>
          <a class="btn btn-light" href="#browse">Browse messages ↓</a>
        </div>
        <div class="hero-note">No account. No profile. Just a song and a message.</div>
      </div>
      <div class="hero-art">
        <div class="halo"></div>
        <div class="envelope-scene">
          <div class="env-back"></div><div class="letter-peek">a song for you ♡</div>
          <div class="env-flap"></div><div class="env-front"></div><div class="seal">♡</div>
          <span class="spark s1">✧</span><span class="spark s2">♡</span><span class="spark s3">✦</span>
        </div>
      </div>
    </section>

    <section class="panel" id="create">
      <div class="eyebrow">Tell them through music</div>
      <h2>Create a Songmail</h2>
      <p class="panel-intro">Add who it's for, write your message, and attach the song that says it best.</p>
      <form id="create-form">
        <div class="form-grid">
          <div class="field">
            <label for="recipient">Who is it for?</label>
            <input id="recipient" name="recipient" maxlength="70" placeholder="Recipient's name" required>
          </div>
          <div class="field">
            <label for="sender">Your name <span class="hint">(optional)</span></label>
            <input id="sender" name="sender" maxlength="70" placeholder="Your name">
          </div>
          <div class="field full">
            <label for="message">Your message</label>
            <textarea id="message" name="message" maxlength="5000" placeholder="Write what you want them to know…" required></textarea>
          </div>
          <div class="field full">
            <label for="song">Song link</label>
            <input id="song" name="song_url" type="url" placeholder="Paste a YouTube, Spotify or other song link" required>
            <span class="hint">YouTube and Spotify links can show a preview in the letter.</span>
          </div>
          <div class="field full">
            <label>How should they open it?</label>
            <div class="choice-row">
              <label class="choice"><input type="radio" name="opening_style" value="wax" checked><span>♥ Break the wax seal</span></label>
              <label class="choice"><input type="radio" name="opening_style" value="cutter"><span>✂ Cut the envelope</span></label>
              <label class="choice"><input type="radio" name="opening_style" value="classic"><span>✧ Open the envelope</span></label>
            </div>
          </div>
          <div class="field full">
            <label class="toggle-line"><input type="checkbox" name="anonymous"> Send anonymously</label>
          </div>
        </div>
        <div class="form-actions">
          <span class="form-status" id="create-status"></span>
          <button class="btn btn-primary" type="submit">Create my Songmail ♡</button>
        </div>
      </form>
    </section>

    <section class="section" id="browse">
      <div class="section-head">
        <div class="eyebrow">Shared with the world</div>
        <h2>Browse Songmails</h2>
        <p>Search for a recipient's name to find public messages.</p>
      </div>
      <div class="browse-search">
        <input id="browse-search" type="search" placeholder="Enter a recipient's name…" aria-label="Search by recipient name">
        <button class="btn btn-primary" id="browse-button" type="button">Search</button>
      </div>
      <div id="gallery" class="gallery"><div class="empty">Loading Songmails…</div></div>
    </section>`;

  document.getElementById('create-form').addEventListener('submit', createLetter);
  document.getElementById('browse-button').addEventListener('click', () => loadGallery(document.getElementById('browse-search').value));
  document.getElementById('browse-search').addEventListener('keydown', event => {
    if (event.key === 'Enter') loadGallery(event.currentTarget.value);
  });
  loadGallery();
}

async function createLetter(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const status = document.getElementById('create-status');
  const button = form.querySelector('button[type="submit"]');
  const values = Object.fromEntries(new FormData(form).entries());
  values.anonymous = form.elements.anonymous.checked;

  try {
    const song = new URL(values.song_url);
    if (!['http:', 'https:'].includes(song.protocol)) throw new Error('Please enter a valid song link.');
  } catch {
    status.textContent = 'Please enter a valid song link.';
    return;
  }

  status.textContent = 'Creating your Songmail…';
  button.disabled = true;
  try {
    const result = await api('/letters', { method: 'POST', body: JSON.stringify(values) });
    app.innerHTML = `
      <section class="panel success-panel">
        <div class="success-heart">♡</div>
        <div class="eyebrow">It's ready to send</div>
        <h2>Your Songmail is ready!</h2>
        <p class="panel-intro">Copy this link and send it to the person you made it for.</p>
        <div class="field"><input id="created-link" readonly value="${esc(result.url)}"></div>
        <div class="actions success-actions">
          <button class="btn btn-primary" id="copy-link" type="button">Copy Songmail link</button>
          <a class="btn btn-light" href="${esc(result.url)}">Open your Songmail ↗</a>
        </div>
        <a class="back-link" href="/#create">Create another Songmail</a>
      </section>`;
    document.getElementById('copy-link').addEventListener('click', () => copyText(result.url));
  } catch (error) {
    status.textContent = error.message;
    button.disabled = false;
  }
}

async function loadGallery(search = '') {
  const gallery = document.getElementById('gallery');
  if (!gallery) return;
  try {
    const data = await api('/letters?q=' + encodeURIComponent(search));
    if (!data.letters.length) {
      gallery.innerHTML = `<div class="empty">No Songmails found${search ? ` for “${esc(search)}”` : ' yet'}. Be the first to send one ♡</div>`;
      return;
    }
    gallery.innerHTML = data.letters.map(letter => `
      <a class="letter-card" href="/letter/${esc(letter.id)}">
        <div class="card-top"><span>♡ SONGMAIL</span><span>${dateText(letter.created_at)}</span></div>
        <div class="card-title">A song for ${esc(letter.recipient)}</div>
        <div class="card-excerpt">${esc(letter.message)}</div>
        <div class="card-bottom"><span>Open message</span><span>♡</span></div>
      </a>`).join('');
  } catch {
    gallery.innerHTML = '<div class="empty">Songmails could not load. Please try again.</div>';
  }
}

function songEmbed(url) {
  try {
    const parsed = new URL(url);
    let id = '';
    if (parsed.hostname.includes('youtu.be')) id = parsed.pathname.slice(1);
    else if (parsed.hostname.includes('youtube.com')) {
      if (parsed.pathname === '/watch') id = parsed.searchParams.get('v') || '';
      else if (parsed.pathname.startsWith('/embed/')) id = parsed.pathname.split('/')[2] || '';
      else if (parsed.pathname.startsWith('/shorts/')) id = parsed.pathname.split('/')[2] || '';
    }
    if (id && /^[\w-]{6,}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
    if (parsed.hostname.includes('spotify.com')) return `https://open.spotify.com/embed${parsed.pathname}`;
  } catch { /* use a normal link below */ }
  return '';
}

async function letterPage(letterId) {
  app.innerHTML = '<div class="loading">Your Songmail is arriving… ♡</div>';
  try {
    const data = await api('/letters/' + letterId);
    const letter = data.letter;
    document.body.classList.add('theme-pink');
    const isCutter = letter.opening_style === 'cutter';
    const isClassic = letter.opening_style === 'classic';
    const senderLine = letter.anonymous ? 'Someone special' : (letter.sender || 'Someone special');

    app.innerHTML = `
      <section class="letter-page">
        <div class="letter-top">
          <div class="eyebrow">A Songmail for ${esc(letter.recipient)}</div>
          <h1>You've got a songmail ♡</h1>
          <p>Someone picked a song and left a message just for you.</p>
        </div>
        <div class="open-stage" id="open-stage">
          <div class="interactive-envelope ${isCutter ? 'cutter-mode' : ''}" id="envelope" role="group" aria-label="Envelope containing your Songmail">
            <div class="env-back"></div><div class="letter-peek">a song for you ♡</div>
            <div class="env-flap"></div><div class="env-front"></div>
            ${isCutter
              ? '<div class="cut-line"></div><button class="cutter" id="cutter" type="button" aria-label="Drag the letter opener across the envelope"><span class="cutter-blade"></span><span class="cutter-handle"></span></button>'
              : '<button class="seal" id="seal" type="button" aria-label="Tap the wax seal to open your Songmail">♡</button>'}
          </div>
          <div class="open-instruction" id="open-instruction">
            <span class="instruction-icon">${isCutter ? '✂' : isClassic ? '☝' : '♡'}</span>
            ${isCutter ? 'Drag the letter opener across the line to open your envelope.' : isClassic ? 'Tap the envelope to open your Songmail.' : 'Tap the heart-shaped wax seal to open your Songmail.'}
            <div class="instruction-actions"><button class="btn btn-light" id="skip-open" type="button">Skip animation</button></div>
          </div>
        </div>
        <article class="letter-paper" id="letter-paper">
          <span class="paper-flower">✿</span>
          <div class="paper-to">For ${esc(letter.recipient)},</div>
          <div class="paper-message">${esc(letter.message)}</div>
          <div class="paper-from">${esc(senderLine)}</div>
          <div class="paper-date">${dateText(letter.created_at)}</div>
        </article>
        <div class="letter-tools" id="letter-tools" hidden>
          <button class="btn btn-light" id="replay" type="button">↻ Replay opening</button>
          <button class="btn btn-light" id="print" type="button">↓ Save / print</button>
          <button class="btn btn-light" id="share" type="button">↗ Copy link</button>
        </div>
        ${letter.song_url ? `
          <div class="music-box">
            <h3>The song they picked for you ♫</h3>
            ${songEmbed(letter.song_url)
              ? `<iframe src="${esc(songEmbed(letter.song_url))}" title="Song preview" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`
              : `<a class="btn btn-primary" href="${esc(letter.song_url)}" target="_blank" rel="noopener">Listen to the song ♫</a>`}
          </div>` : ''}
        <div class="letter-home"><a class="btn btn-light" href="/#browse">Browse more Songmails</a></div>
      </section>`;

    const open = () => {
      const envelope = document.getElementById('envelope');
      if (envelope.classList.contains('opened')) return;
      envelope.classList.add('opened');
      document.getElementById('open-instruction').style.display = 'none';
      setTimeout(() => {
        document.getElementById('letter-paper').classList.add('visible');
        document.getElementById('letter-tools').hidden = false;
        document.getElementById('letter-paper').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 900);
    };

    if (isCutter) {
      const cutter = document.getElementById('cutter');
      let startX = null;
      cutter.addEventListener('pointerdown', event => {
        startX = event.clientX;
        cutter.setPointerCapture(event.pointerId);
      });
      cutter.addEventListener('pointermove', event => {
        if (startX === null) return;
        const distance = event.clientX - startX;
        cutter.style.transform = `translateX(${Math.max(-8, Math.min(230, distance))}px) rotate(-12deg)`;
      });
      const finish = event => {
        if (startX === null) return;
        const distance = event.clientX - startX;
        startX = null;
        if (Math.abs(distance) > 95) open();
        else cutter.style.transform = '';
      };
      cutter.addEventListener('pointerup', finish);
      cutter.addEventListener('pointercancel', finish);
      cutter.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); }
      });
    } else if (isClassic) {
      document.getElementById('envelope').addEventListener('click', open);
    } else {
      document.getElementById('seal').addEventListener('click', open);
    }

    document.getElementById('skip-open').addEventListener('click', open);
    document.getElementById('replay').addEventListener('click', () => {
      const paper = document.getElementById('letter-paper');
      const tools = document.getElementById('letter-tools');
      const envelope = document.getElementById('envelope');
      paper.classList.remove('visible');
      tools.hidden = true;
      envelope.classList.remove('opened');
      document.getElementById('open-instruction').style.display = 'block';
      const cutter = document.getElementById('cutter');
      if (cutter) cutter.style.transform = '';
      document.getElementById('open-stage').scrollIntoView({ behavior: 'smooth' });
    });
    document.getElementById('print').addEventListener('click', () => window.print());
    document.getElementById('share').addEventListener('click', () => copyText(location.href));
  } catch (error) {
    app.innerHTML = `<section class="panel error-panel"><div class="eyebrow">A little pause</div><h2>We couldn't open this Songmail</h2><p class="panel-intro">${esc(error.message)} The link may be incorrect.</p><a class="btn btn-primary" href="/">Back to Songmail</a></section>`;
  }
}

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    toast('Songmail link copied ♡');
  } catch {
    const input = document.createElement('textarea');
    input.value = value;
    document.body.appendChild(input);
    input.select();
    document.execCommand('copy');
    input.remove();
    toast('Songmail link copied ♡');
  }
}

function route() {
  document.body.className = '';
  const match = location.pathname.match(/^\/letter\/([a-f0-9]+)\/?$/i);
  if (match) letterPage(match[1]);
  else home();
}

window.addEventListener('popstate', route);
window.addEventListener('hashchange', () => {
  if (!location.pathname.startsWith('/letter/')) home();
});
route();
