(function(){
  const preloader = document.getElementById('preloader');
  const loaderStage = document.getElementById('loaderStage');
  const preloaderWelcomeStage = document.getElementById('preloaderWelcomeStage');
  const flaireTextFill = document.getElementById('flaireTextFill');
  const loadingPercent = document.getElementById('loadingPercent');

  const loaderDuration = 4200;
  let loaderStartTime = null;

  function animateLoader(timestamp) {
    if (!loaderStartTime) loaderStartTime = timestamp;
    const elapsed = timestamp - loaderStartTime;
    const progress = Math.min((elapsed / loaderDuration) * 100, 100);

    loadingPercent.textContent = Math.floor(progress) + '%';
    flaireTextFill.style.clipPath = 'inset(0 ' + (100 - progress) + '% 0 0)';

    if (progress < 100) {
      requestAnimationFrame(animateLoader);
    } else {
      setTimeout(() => {
        loaderStage.classList.add('fade-out');
        setTimeout(() => {
          preloaderWelcomeStage.classList.add('is-active');
          setTimeout(() => {
            preloader.classList.add('hide');
            document.body.classList.remove('preloader-lock');
          }, 2600);
        }, 450);
      }, 300);
    }
  }

  requestAnimationFrame(animateLoader);

  const FOLDER = '';
  const PREFIX = 'ezgif-frame-';
  const EXT    = '.png';
  const TOTAL  = 219;
  const PAD    = 3;
  const FIT    = 'cover';

  const VALID_FRAMES = new Set([
    1,2,3,4,5,7,8,9,10,11,12,14,15,16,17,18,19,21,22,23,24,25,26,28,29,30,
    31,32,33,35,36,37,38,39,40,42,43,44,45,46,47,90,91,97,98,104,105,106,107,
    108,109,110,111,112,113,114,115,116,117,118,119,121,122,123,124,125,127,
    128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,
    146,149,150,151,152,153,154,155,156,157,158,161,162,163,164,165,168,169,
    170,171,172,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,
    205,206,207,208,209,210,211,212,213,214,215,216,217,218,219
  ]);

  const src = n => FOLDER + PREFIX + String(n).padStart(PAD,'0') + EXT;
  const frames = new Array(TOTAL + 1);
  const $ = id => document.getElementById(id);
  const cv = $('cv'), ctx = cv.getContext('2d', { alpha: false, desynchronized: true });
  const slider = $('slider');
  const section = $('tryon');
  const floatLookTag = $('floatLookTag');
  const floatLookSub = floatLookTag.querySelector('span');
  const floatLookTitle = floatLookTag.querySelector('strong');
  const sidePills = [$('floatTag1'), $('floatTag2'), $('floatTag3')];
  slider.max = TOTAL;

  let target = 1, shown = 1, velocity = 0, lastRendered = -1, sliderBusy = false, lastTime = performance.now();
  let drawW = 0, drawH = 0, drawX = 0, drawY = 0, cachedNatW = 0, cachedNatH = 0;

  const lookNames = [
    'Noir Runway Capsule',
    'Obsidian Street Edit',
    'Avant-Garde Drape',
    'Midnight Velvet Drop',
    'Atelier Finale Look'
  ];

  const archLinks = [
    'https://i.pinimg.com/736x/f2/a8/3e/f2a83edd7a71a846f3bda72a9bc26f5c.jpg',
    'https://i.pinimg.com/736x/6b/73/c1/6b73c130d79de7ff4409842452aff076.jpg',
    'https://i.pinimg.com/736x/dd/08/aa/dd08aa494c7aa5b6a6887c55b9bbbc9c.jpg',
    'https://i.pinimg.com/736x/ec/34/b7/ec34b7c622a5d0494921e985dac61468.jpg',
    'https://i.pinimg.com/736x/ed/a5/24/eda524f26f4d550233a261ccf160f44b.jpg'
  ];
  $('arches').innerHTML = archLinks.map(url => '<div class="arch"><img alt="pic" src="'+url+'"></div>').join('');

  function nearest(idx){
    const base = Math.max(1, Math.min(TOTAL, idx));
    if(frames[base]) return frames[base];
    for(let d=1; d<TOTAL; d++){
      if(frames[base-d]) return frames[base-d];
      if(frames[base+d]) return frames[base+d];
    }
    return null;
  }

  function updateMetrics(img){
    if(img.naturalWidth === cachedNatW && img.naturalHeight === cachedNatH && drawW > 0) return;
    cachedNatW = img.naturalWidth;
    cachedNatH = img.naturalHeight;
    const cw = cv.width, ch = cv.height;
    const k = FIT==='cover' ? Math.max(cw/cachedNatW, ch/cachedNatH)
                            : Math.min(cw/cachedNatW, ch/cachedNatH);
    drawW = cachedNatW * k;
    drawH = cachedNatH * k;
    drawX = (cw - drawW) * 0.5;
    drawY = (ch - drawH) * 0.5;
  }

  let lastTagFrame = -1;
  function updateFloatingTexts(frameNum){
    const rounded = Math.round(frameNum);
    if(rounded === lastTagFrame) return;
    lastTagFrame = rounded;
    const padded = String(rounded).padStart(3, '0');
    floatLookSub.textContent = 'Frame ' + padded + ' / ' + TOTAL;
    const stageIdx = Math.min(lookNames.length - 1, Math.floor(((rounded - 1) / TOTAL) * lookNames.length));
    floatLookTitle.textContent = lookNames[stageIdx];
    const activeSide = stageIdx % sidePills.length;
    sidePills.forEach((pill, i) => pill.classList.toggle('is-active', i === activeSide));
  }

  function render(force){
    if(!force && Math.abs(shown - lastRendered) < 0.0008) return;
    const low = Math.floor(shown);
    const high = Math.min(TOTAL, low + 1);
    const blend = shown - low;

    const imgA = nearest(low);
    if(!imgA) return;
    updateMetrics(imgA);

    ctx.globalAlpha = 1;
    ctx.drawImage(imgA, drawX, drawY, drawW, drawH);

    if(blend > 0.015 && high !== low){
      const imgB = nearest(high);
      if(imgB && imgB !== imgA){
        ctx.globalAlpha = blend * blend * (3 - 2 * blend);
        ctx.drawImage(imgB, drawX, drawY, drawW, drawH);
      }
    }
    ctx.globalAlpha = 1;
    lastRendered = shown;
    updateFloatingTexts(shown);
  }

  function tick(now){
    const dt = Math.min(0.05, (now - lastTime) * 0.001);
    lastTime = now;

    const spring = 1 - Math.exp(-10 * dt);
    const diff = target - shown;
    velocity = velocity * 0.65 + diff * spring * 0.35;
    shown += diff * spring + velocity * 0.15;

    if(Math.abs(target - shown) < 0.002 && Math.abs(velocity) < 0.002){
      shown = target;
      velocity = 0;
    }

    if(!sliderBusy) slider.value = shown.toFixed(3);
    render(false);
    requestAnimationFrame(tick);
  }

  function onScroll(){
    const r = section.getBoundingClientRect();
    const range = section.offsetHeight - window.innerHeight;
    if(range <= 0) return;
    const p = Math.min(1, Math.max(0, -r.top / range));
    target = p * (TOTAL - 1) + 1;
  }
  addEventListener('scroll', onScroll, {passive:true});

  function fit(){
    const dpr = Math.min(window.devicePixelRatio||1, 1.5);
    cv.width = Math.round(cv.clientWidth*dpr);
    cv.height = Math.round(cv.clientHeight*dpr);
    drawW = 0;
    render(true);
  }
  addEventListener('resize', ()=>{ fit(); onScroll(); }, {passive:true});

  slider.addEventListener('pointerdown', ()=> sliderBusy = true);
  addEventListener('pointerup', ()=> sliderBusy = false);
  slider.addEventListener('input', ()=>{
    const n = +slider.value;
    target = n;
    const range = section.offsetHeight - window.innerHeight;
    const top = section.getBoundingClientRect().top + scrollY;
    window.scrollTo(0, top + (n-1)/(TOTAL-1)*range);
  });

  function load(n){
    if(!VALID_FRAMES.has(n)) return Promise.resolve(false);
    return new Promise(res=>{
      const img = new Image();
      img.decoding = 'async';
      img.onload = async ()=>{
        try{ await img.decode(); }catch(e){}
        frames[n] = img;
        res(true);
      };
      img.onerror = ()=> res(false);
      img.src = src(n);
    });
  }

  function order(){
    const seen = new Set([1]), out = [1];
    [24,12,6,3,1].forEach(step=>{
      for(let i=1;i<=TOTAL;i+=step){
        if(!seen.has(i) && VALID_FRAMES.has(i)){ seen.add(i); out.push(i); }
      }
    });
    if(!seen.has(TOTAL) && VALID_FRAMES.has(TOTAL)) out.push(TOTAL);
    return out;
  }

  async function loadAll(){
    const ok = await load(1);
    fit();
    render(true);
    if(ok) cv.classList.add('is-ready');
    const queue = order().slice(1);
    const workers = Array.from({length:20}, async ()=>{
      while(queue.length){
        const idx = queue.shift();
        const loaded = await load(idx);
        if(loaded && !cv.classList.contains('is-ready')){
          render(true);
          cv.classList.add('is-ready');
        }
      }
    });
    await Promise.all(workers);
    render(true);
  }

  fit();
  loadAll();
  onScroll();
  requestAnimationFrame(tick);

  const DEFAULT_MODEL = 'model.png';

  const orbitLooks = [
    {
      card: 'https://i.pinimg.com/736x/ea/95/b5/ea95b5b531e83c295aff60e8fe3162c1.jpg',
      bg:   'black.png'
    },
    {
      card: 'https://i.pinimg.com/1200x/cb/65/8d/cb658d1bfab5be4b72531d611c6d23f3.jpg',
      bg:   'golden.png'
    },
    {
      card: 'https://i.pinimg.com/736x/f6/5b/84/f65b84cf104fb5c68ba1e62b367da3fb.jpg',
      bg:   'red.png'
    },
    {
      card: 'https://i.pinimg.com/736x/8c/8a/b4/8c8ab4f42770bd8815f9824348b8f391.jpg',
      bg:   'green.png'
    },
    {
      card: 'https://i.pinimg.com/736x/30/58/9d/30589dc0c3d0bc3789d7505aa9e589ba.jpg',
      bg:   'pink dress.png'
    },
    {
      card: 'https://i.pinimg.com/736x/eb/56/85/eb56853c31952ab889e45df5d58fe038.jpg',
      bg:   'jeans.png'
    },
    {
      card: 'https://i.pinimg.com/1200x/1e/9c/65/1e9c65cc84aa4bd6c154d9ce892935c4.jpg',
      bg:   'res.png'
    },
    {
      card: 'https://i.pinimg.com/736x/95/70/b1/9570b1bfc9535ff50ab5cc301fd5df02.jpg',
      bg:   'one more.png'
    }
  ];

  const wheel = $('orbitWheel');
  const bgLayers = [$('orbitBgImgA'), $('orbitBgImgB')];
  const resetBtn = $('orbitReset');
  const count = orbitLooks.length;
  const stepAngle = 360 / count;

  let activeLayer = 0;
  let currentModelSrc = DEFAULT_MODEL;
  let selectedIndex = -1;
  let currentAngle = 0;
  let targetAngle = 0;
  let autoSpin = true;
  let resumeTimer = null;

  [DEFAULT_MODEL, ...orbitLooks.map(item => item.bg)].forEach(path => {
    const pre = new Image();
    pre.src = path;
  });

  function getRadius(){
    if (window.innerWidth < 520) return 195;
    if (window.innerWidth < 860) return 260;
    return Math.min(620, window.innerWidth * 0.36);
  }

  orbitLooks.forEach((item, idx) => {
    const card = document.createElement('div');
    card.className = 'orbit-card';
    card.innerHTML = '<img alt="pic" src="' + item.card + '">';
    card.addEventListener('click', () => selectOrbitLook(idx));
    wheel.appendChild(card);
  });

  const cardEls = Array.from(wheel.children);

  function layoutCards(){
    const r = getRadius();
    const dropY = window.innerWidth < 860 ? 95 : 155;
    cardEls.forEach((card, idx) => {
      const deg = idx * stepAngle;
      const isSelected = idx === selectedIndex;
      card.classList.toggle('active', isSelected);
      if(isSelected){
        card.style.transform = 'rotateY(' + deg + 'deg) translateZ(' + (r + 45) + 'px) translateY(' + dropY + 'px) scale(0.86) rotateX(10deg)';
      } else {
        card.style.transform = 'rotateY(' + deg + 'deg) translateZ(' + r + 'px)';
      }
    });
  }
  layoutCards();
  addEventListener('resize', layoutCards, {passive:true});

  function switchCenterModel(newSrc){
    if(newSrc === currentModelSrc) return;
    currentModelSrc = newSrc;
    const nextLayer = 1 - activeLayer;
    const incoming = bgLayers[nextLayer];
    const outgoing = bgLayers[activeLayer];

    incoming.style.transition = 'none';
    incoming.classList.remove('is-visible');
    incoming.src = newSrc;
    incoming.style.zIndex = '2';
    outgoing.style.zIndex = '1';

    void incoming.offsetWidth;
    incoming.style.transition = '';
    outgoing.style.transition = '';

    requestAnimationFrame(() => {
      incoming.classList.add('is-visible');
      outgoing.classList.remove('is-visible');
      activeLayer = nextLayer;
    });
  }

  function selectOrbitLook(idx){
    autoSpin = false;
    selectedIndex = idx;
    layoutCards();

    const desired = -idx * stepAngle;
    const delta = ((desired - currentAngle + 540) % 360) - 180;
    targetAngle = currentAngle + delta - 360;

    switchCenterModel(orbitLooks[idx].bg);

    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => {
      selectedIndex = -1;
      layoutCards();
      autoSpin = true;
    }, 3600);
  }

  resetBtn.addEventListener('click', () => {
    clearTimeout(resumeTimer);
    selectedIndex = -1;
    layoutCards();
    targetAngle = currentAngle - 360;
    autoSpin = true;
    switchCenterModel(DEFAULT_MODEL);
  });

  let prevOrbitTime = performance.now();
  function animateWheel(now){
    const dt = Math.min(0.05, (now - prevOrbitTime) * 0.001);
    prevOrbitTime = now;

    if(autoSpin){
      targetAngle -= 14 * dt;
    }

    currentAngle += (targetAngle - currentAngle) * Math.min(1, 6.5 * dt);
    wheel.style.transform = 'rotateY(' + currentAngle.toFixed(3) + 'deg)';
    requestAnimationFrame(animateWheel);
  }
  requestAnimationFrame(animateWheel);

  const contactForm = $('contactForm');
  const contactEmail = $('contactEmail');
  const contactNote = $('contactNote');
  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    if(!contactEmail.value.trim()) return;
    contactNote.textContent = 'Request received — our stylist will reach out shortly.';
    contactEmail.value = '';
  });

  const signupModal = $('signupModal');
  const openSignup = $('openSignup');
  const closeSignup = $('closeSignup');
  const signupForm = $('signupForm');
  const signupNote = $('signupNote');

  function showSignup(){
    signupModal.classList.add('is-open');
    signupModal.setAttribute('aria-hidden','false');
    document.body.classList.add('signup-lock');
    setTimeout(() => $('signupName').focus(), 250);
  }
  function hideSignup(){
    signupModal.classList.remove('is-open');
    signupModal.setAttribute('aria-hidden','true');
    document.body.classList.remove('signup-lock');
    signupNote.textContent = '';
    signupNote.classList.remove('error');
    openSignup.focus();
  }
  openSignup.addEventListener('click', e => {
    e.preventDefault();
    showSignup();
  });
  closeSignup.addEventListener('click', hideSignup);
  signupModal.addEventListener('click', e => {
    if(e.target === signupModal) hideSignup();
  });
  document.addEventListener('keydown', e => {
    if(e.key === 'Escape' && signupModal.classList.contains('is-open')) hideSignup();
  });
  signupForm.addEventListener('submit', e => {
    e.preventDefault();
    if(!signupForm.reportValidity()) return;
    signupNote.classList.remove('error');
    signupNote.textContent = 'Your details look good. Account creation needs a backend connection.';
  });
  $('signupSignIn').addEventListener('click', e => {
    e.preventDefault();
    signupNote.classList.add('error');
    signupNote.textContent = 'Sign-in is not connected yet.';
  });

  const arena = $('gravityArena');
  const rebuildBtn = $('rebuildFooterBtn');
  const letterEls = Array.from(arena.querySelectorAll('.grav-letter'));

  let bodies = [];
  let mode = 'built';
  let cycleTimer = null;
  let draggingBody = null;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let pointerMoved = false;

  function computeHomePositions(){
    const arenaW = arena.clientWidth;
    const arenaH = arena.clientHeight;
    const widths = letterEls.map(el => el.offsetWidth || 60);
    const heights = letterEls.map(el => el.offsetHeight || 100);
    const gap = Math.max(8, (arenaW - widths.reduce((a,b)=>a+b,0)) / (letterEls.length + 1));
    const totalW = widths.reduce((a,b)=>a+b,0) + gap * (letterEls.length - 1);
    let cursorX = (arenaW - totalW) * 0.5;

    bodies = letterEls.map((el, i) => {
      const w = widths[i];
      const h = heights[i];
      const homeX = cursorX;
      const homeY = Math.max(6, (arenaH - h) * 0.5);
      cursorX += w + gap;
      const prev = bodies[i];
      return {
        el,
        w,
        h,
        homeX,
        homeY,
        x: prev && mode !== 'built' ? prev.x : homeX,
        y: prev && mode !== 'built' ? prev.y : homeY,
        vx: prev ? prev.vx : 0,
        vy: prev ? prev.vy : 0,
        angle: prev && mode !== 'built' ? prev.angle : 0,
        vAngle: prev ? prev.vAngle : 0
      };
    });
  }

  function triggerFall(impactIndex){
    clearTimeout(cycleTimer);
    mode = 'falling';
    bodies.forEach((b, i) => {
      const spread = typeof impactIndex === 'number' ? (i - impactIndex) * 115 : (i - 2.5) * 65;
      b.vx = spread + (Math.random() - 0.5) * 340;
      b.vy = -180 - Math.random() * 220;
      b.vAngle = (Math.random() - 0.5) * 9.5;
    });
    cycleTimer = setTimeout(triggerRebuild, 4500);
  }

  function triggerRebuild(){
    clearTimeout(cycleTimer);
    mode = 'rebuilding';
    bodies.forEach(b => {
      b.vx = 0;
      b.vy = 0;
      b.vAngle = 0;
    });
    cycleTimer = setTimeout(() => {
      mode = 'built';
    }, 1100);
  }

  rebuildBtn.addEventListener('click', triggerRebuild);

  arena.addEventListener('click', e => {
    if(e.target === arena && mode === 'built'){
      triggerFall();
    }
  });

  bodies = [];
  computeHomePositions();
  addEventListener('resize', computeHomePositions, {passive:true});

  letterEls.forEach((el, idx) => {
    el.addEventListener('pointerdown', e => {
      e.stopPropagation();
      const b = bodies[idx];
      if(!b) return;
      pointerMoved = false;
      draggingBody = b;
      const rect = arena.getBoundingClientRect();
      dragOffsetX = (e.clientX - rect.left) - b.x;
      dragOffsetY = (e.clientY - rect.top) - b.y;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      el.setPointerCapture(e.pointerId);
    });

    el.addEventListener('pointermove', e => {
      if(draggingBody !== bodies[idx]) return;
      if(Math.abs(e.clientX - lastPointerX) > 3 || Math.abs(e.clientY - lastPointerY) > 3){
        pointerMoved = true;
        mode = 'falling';
        clearTimeout(cycleTimer);
      }
      if(!pointerMoved) return;
      const rect = arena.getBoundingClientRect();
      const nx = (e.clientX - rect.left) - dragOffsetX;
      const ny = (e.clientY - rect.top) - dragOffsetY;
      draggingBody.vx = (e.clientX - lastPointerX) * 28;
      draggingBody.vy = (e.clientY - lastPointerY) * 28;
      draggingBody.vAngle = draggingBody.vx * 0.008;
      draggingBody.x = nx;
      draggingBody.y = ny;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    });

    el.addEventListener('pointerup', () => {
      if(draggingBody === bodies[idx]){
        draggingBody = null;
        if(!pointerMoved){
          triggerFall(idx);
        } else {
          cycleTimer = setTimeout(triggerRebuild, 3800);
        }
      }
    });
  });

  let lastGravTime = performance.now();
  function stepGravity(now){
    const dt = Math.min(0.035, (now - lastGravTime) * 0.001);
    lastGravTime = now;
    const arenaW = arena.clientWidth;
    const arenaH = arena.clientHeight;

    if(mode === 'falling'){
      const gravity = 1550;
      const restitution = 0.44;
      const friction = 0.88;

      for(let i = 0; i < bodies.length; i++){
        const b = bodies[i];
        if(b === draggingBody) continue;

        b.vy += gravity * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.angle += b.vAngle * dt;

        const floorY = arenaH - b.h * 0.92;
        if(b.y > floorY){
          b.y = floorY;
          if(Math.abs(b.vy) > 40){
            b.vy = -b.vy * restitution;
            b.vAngle += b.vx * 0.004;
          } else {
            b.vy = 0;
          }
          b.vx *= friction;
          b.vAngle *= 0.82;
        }

        if(b.x < 4){
          b.x = 4;
          b.vx = Math.abs(b.vx) * restitution;
        } else if(b.x + b.w > arenaW - 4){
          b.x = arenaW - b.w - 4;
          b.vx = -Math.abs(b.vx) * restitution;
        }
      }

      for(let i = 0; i < bodies.length; i++){
        for(let j = i + 1; j < bodies.length; j++){
          const a = bodies[i];
          const b = bodies[j];
          const ax = a.x + a.w * 0.5;
          const ay = a.y + a.h * 0.5;
          const bx = b.x + b.w * 0.5;
          const by = b.y + b.h * 0.5;
          const dx = bx - ax;
          const dy = by - ay;
          const minDistX = (a.w + b.w) * 0.36;
          const minDistY = (a.h + b.h) * 0.34;

          if(Math.abs(dx) < minDistX && Math.abs(dy) < minDistY){
            const overlapX = (minDistX - Math.abs(dx)) * 0.5;
            const sign = dx >= 0 ? 1 : -1;
            if(a !== draggingBody) a.x -= overlapX * sign;
            if(b !== draggingBody) b.x += overlapX * sign;
            const tempVx = a.vx;
            a.vx = b.vx * 0.75;
            b.vx = tempVx * 0.75;
            a.vAngle -= sign * 1.4;
            b.vAngle += sign * 1.4;
          }
        }
      }
    } else if(mode === 'rebuilding' || mode === 'built'){
      const ease = mode === 'built' ? 1 : Math.min(1, 6.8 * dt);
      bodies.forEach(b => {
        b.x += (b.homeX - b.x) * ease;
        b.y += (b.homeY - b.y) * ease;
        b.angle += (0 - b.angle) * ease;
      });
    }

    bodies.forEach(b => {
      b.el.style.transform = 'translate3d(' + b.x.toFixed(2) + 'px,' + b.y.toFixed(2) + 'px,0) rotate(' + b.angle.toFixed(3) + 'rad)';
    });

    requestAnimationFrame(stepGravity);
  }
  requestAnimationFrame(stepGravity);
})();