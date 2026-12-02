(() => {
  // 1. Dynamic Year
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  // 2. Character-by-Character Setup for Closing Quote (Word-Safe Wrapping!)
  const closingLine = document.getElementById('closingLine');
  let closingChars = [];
  if (closingLine) {
    const words = closingLine.textContent.trim().split(/\s+/);
    closingLine.textContent = '';
    words.forEach((word, wIdx) => {
      const wordWrap = document.createElement('span');
      wordWrap.className = 's9-word';
      word.split('').forEach((ch) => {
        const span = document.createElement('span');
        span.className = 's9-char';
        span.textContent = ch;
        wordWrap.appendChild(span);
        closingChars.push(span);
      });
      closingLine.appendChild(wordWrap);
      if (wIdx < words.length - 1) {
        closingLine.appendChild(document.createTextNode(' '));
      }
    });
  }

  // 3. Elements for Scroll Choreography
  const progressBar = document.getElementById('scrollProgressBar');
  const cornerLinks = Array.from(document.querySelectorAll('.corner-link'));
  const earlyAccessCornerLink = document.getElementById('earlyAccessCornerLink');
  const swipeCue = document.getElementById('swipeCue');
  const narrativeContainer = document.getElementById('narrative-container');
  const narrativePanels = Array.from(document.querySelectorAll('.narrative-panel'));
  const narrativeDots = Array.from(document.querySelectorAll('.ndot'));
  const saguLogoReveal = document.getElementById('saguLogoReveal');
  const section5 = document.getElementById('section-5');
  const section6 = document.getElementById('section-6');
  const section7 = document.getElementById('section-7');
  const whatWeOfferSection = document.getElementById('what-we-offer');
  const earlyAccessSection = document.getElementById('early-access');
  const s6Steps = Array.from(document.querySelectorAll('.s6-step-block'));
  const s6Views = Array.from(document.querySelectorAll('.ep-view'));
  const s6Pills = Array.from(document.querySelectorAll('.s6-pill'));
  const scrollIcons = Array.from(document.querySelectorAll('.scroll-icon'));

  function setS6ActiveStep(idx) {
    const clamped = Math.max(0, Math.min(4, idx));
    s6Steps.forEach((el, i) => el.classList.toggle('is-active', i === clamped));
    s6Views.forEach((el, i) => el.classList.toggle('is-active', i === clamped));
    s6Pills.forEach((el, i) => el.classList.toggle('is-active', i === clamped));
  }

  s6Pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const target = Number(pill.dataset.gotoStep || 0);
      if (!section6) {
        setS6ActiveStep(target);
        return;
      }
      const rect = section6.getBoundingClientRect();
      const topAbs = window.scrollY + rect.top;
      const scrollable = Math.max(1, section6.offsetHeight - window.innerHeight);
      const frac = (target + 0.35) / 5;
      window.scrollTo({ top: topAbs + scrollable * frac, behavior: 'smooth' });
    });
  });

  narrativeDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.dataset.dot || 0);
      if (!narrativeContainer) return;
      const rect = narrativeContainer.getBoundingClientRect();
      const topAbs = window.scrollY + rect.top;
      const scrollable = Math.max(1, narrativeContainer.offsetHeight - window.innerHeight);
      const frac = (idx + 0.35) / 4;
      window.scrollTo({ top: topAbs + scrollable * frac, behavior: 'smooth' });
    });
  });

  function updateScrollDrivenIcons() {
    if (prefersReducedMotion) {
      scrollIcons.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      return;
    }

    const vh = window.innerHeight || 800;
    const isMobile = window.innerWidth <= 820;
    const xDist = isMobile ? 88 : 190;

    scrollIcons.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const startY = vh * 0.98;
      const endY = vh * 0.56;
      const raw = clamp01((startY - rect.top) / Math.max(120, startY - endY));
      const rem = 1 - raw;
      const dir = el.dataset.fly === 'right' ? 1 : -1;
      const tx = dir * xDist * rem;
      const rot = dir * 18 * rem;
      const scale = 0.68 + 0.32 * raw;

      el.style.opacity = String(0.2 + 0.8 * raw);
      el.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
    });
  }

  function updateOnScroll() {
    const docMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollFrac = clamp01(window.scrollY / docMax);
    if (progressBar) {
      progressBar.style.width = `${(scrollFrac * 100).toFixed(2)}%`;
    }

    // A. Opening Sticky Narrative (Panels 1–4 + Void -> Cream interpolation)
    if (narrativeContainer) {
      const rect = narrativeContainer.getBoundingClientRect();
      const total = Math.max(1, narrativeContainer.offsetHeight - window.innerHeight);
      const p = clamp01(-rect.top / total);
      const panelIndex = Math.min(3, Math.floor(p * 4));

      narrativePanels.forEach((panel, i) => panel.classList.toggle('is-active', i === panelIndex));
      narrativeDots.forEach((dot, i) => dot.classList.toggle('is-active', i === panelIndex));

      // Smoothly transition black #000000 into crisp white #FFFFFF at the end of Panel 4
      const bgMix = clamp01((p - 0.86) / 0.14);
      const val = Math.round(255 * bgMix);
      const txtVal = Math.round(255 * (1 - bgMix));
      narrativeContainer.style.backgroundColor = `rgb(${val}, ${val}, ${val})`;
      if (narrativePanels[3]) {
        narrativePanels[3].style.color = `rgb(${txtVal}, ${txtVal}, ${txtVal})`;
      }
      narrativeDots.forEach((dot) => {
        if (!dot.classList.contains('is-active')) {
          dot.style.backgroundColor = bgMix > 0.5 ? 'rgba(0, 0, 0, 0.25)' : '';
        } else {
          dot.style.backgroundColor = '';
        }
      });
    }

    // B. Section 5 SVG Brand Draw-On
    if (saguLogoReveal && section5) {
      const r5 = section5.getBoundingClientRect();
      const shouldDraw = r5.top < window.innerHeight * 0.78;
      saguLogoReveal.classList.toggle('is-drawn', shouldDraw);
    }

    // C. Section 6 Sticky 5-Step Phone Walkthrough
    if (section6) {
      const r6 = section6.getBoundingClientRect();
      const total6 = Math.max(1, section6.offsetHeight - window.innerHeight);
      const p6 = clamp01(-r6.top / total6);
      const activeStep = Math.min(4, Math.floor(p6 * 5));
      setS6ActiveStep(activeStep);
    }

    // D. Corner Links Theme Awareness (Black vs White background)
    if (cornerLinks.length && section5 && section7 && earlyAccessSection) {
      const topY = 40;
      const r5 = section5.getBoundingClientRect();
      const r7 = section7.getBoundingClientRect();
      const rOffer = whatWeOfferSection ? whatWeOfferSection.getBoundingClientRect() : null;
      const r8 = earlyAccessSection.getBoundingClientRect();
      const onLight =
        (r5.top <= topY && r7.top > topY) ||
        (rOffer ? rOffer.top <= topY && r8.bottom > topY : r8.top <= topY && r8.bottom > topY);
      cornerLinks.forEach((link) => link.classList.toggle('is-on-cream', onLight));
    }

    // E. Bidirectional Side-Traveling Scroll Icons
    updateScrollDrivenIcons();

    // Show swipe cue at top, fade out once user begins swiping/scrolling
    if (swipeCue) {
      swipeCue.classList.toggle('is-hidden', window.scrollY > 60);
    }

    // F. Closing Line Character-by-Character Reveal
    if (closingLine && closingChars.length) {
      const rc = closingLine.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const cp = clamp01((vh * 0.92 - rc.top) / (vh * 0.42));
      const litCount = Math.round(cp * closingChars.length);
      closingChars.forEach((ch, idx) => ch.classList.toggle('is-lit', idx < litCount));
    }
  }

  let ticking = false;
  function requestScrollTick() {
    if (!ticking) {
      requestAnimationFrame(() => {
        updateOnScroll();
        ticking = false;
      });
      ticking = true;
    }
  }

  updateOnScroll();
  window.addEventListener('scroll', requestScrollTick, { passive: true });
  window.addEventListener('resize', requestScrollTick, { passive: true });

  if (earlyAccessCornerLink && earlyAccessSection) {
    earlyAccessCornerLink.addEventListener('click', (e) => {
      e.preventDefault();
      earlyAccessSection.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // 4. Full-Screen Popping Hearts Celebration
  const screenHeartLayer = document.getElementById('screenHeartLayer');

  function spawnScreenHeartPop(count = 30) {
    if (!screenHeartLayer || prefersReducedMotion) return;
    const hearts = ['💙', '🩵', '🤍', '🖤', '✨'];
    for (let i = 0; i < count; i += 1) {
      const h = document.createElement('span');
      h.className = 'screen-heart-pop';
      h.textContent = hearts[i % hearts.length];
      h.style.left = `${4 + Math.random() * 92}vw`;
      h.style.bottom = `${-8 + Math.random() * 40}vh`;
      h.style.fontSize = `${18 + Math.round(Math.random() * 20)}px`;
      h.style.animationDelay = `${(Math.random() * 0.65).toFixed(2)}s`;
      h.style.setProperty('--pop-dur', `${(1.8 + Math.random() * 1.1).toFixed(2)}s`);
      h.style.setProperty('--drift-mid', `${Math.round(-24 + Math.random() * 48)}px`);
      h.style.setProperty('--drift-end', `${Math.round(-50 + Math.random() * 100)}px`);
      h.style.setProperty('--rise-y', `${-Math.round(220 + Math.random() * 260)}px`);
      h.style.setProperty('--rot-start', `${Math.round(-28 + Math.random() * 56)}deg`);
      h.style.setProperty('--rot-end', `${Math.round(-40 + Math.random() * 80)}deg`);
      screenHeartLayer.appendChild(h);
      setTimeout(() => h.remove(), 3400);
    }
  }

  const demoSayHello = document.getElementById('demoSayHello');
  if (demoSayHello) {
    demoSayHello.addEventListener('click', () => {
      spawnScreenHeartPop(14);
      setS6ActiveStep(4);
    });
  }

  // 5. Section 7 — 3-Second ₹3,500 -> ₹0 Countdown Animation
  const zeroCounterEl = document.getElementById('zeroCounter');
  const zeroPriceDisplay = document.getElementById('zeroPriceDisplay');
  const zeroProgressBar = document.getElementById('zeroProgressBar');
  const zeroStatusLabel = document.getElementById('zeroStatusLabel');
  const zeroSpotlight = document.getElementById('zeroSpotlight');

  let zeroRunning = false;
  let zeroHasPlayed = false;

  function runThreeSecondZeroAnimation() {
    if (!zeroCounterEl || zeroRunning) return;
    zeroRunning = true;
    const startAmount = 3500;
    const duration = 3000;
    const startTime = performance.now();

    if (zeroPriceDisplay) {
      zeroPriceDisplay.classList.remove('is-celebrated');
      zeroPriceDisplay.classList.add('is-counting');
    }
    if (zeroStatusLabel) {
      zeroStatusLabel.textContent = 'Dropping ₹3,500/mo paywalls down to ₹0...';
    }

    function step(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 2.3);
      const current = Math.max(0, Math.round(startAmount * (1 - eased)));
      zeroCounterEl.textContent = current.toLocaleString('en-IN');

      if (zeroProgressBar) {
        zeroProgressBar.style.width = `${(progress * 100).toFixed(1)}%`;
      }

      if (progress > 0.6 && progress < 1 && zeroStatusLabel) {
        zeroStatusLabel.textContent = 'Removing paywalls... almost ₹0.';
      }

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        zeroCounterEl.textContent = '0';
        zeroRunning = false;
        if (zeroProgressBar) zeroProgressBar.style.width = '100%';
        if (zeroStatusLabel) {
          zeroStatusLabel.textContent = 'Forever. No paywall on anything. (Tap to replay)';
        }
        if (zeroPriceDisplay) {
          zeroPriceDisplay.classList.remove('is-counting');
          zeroPriceDisplay.classList.add('is-celebrated');
        }
      }
    }

    requestAnimationFrame(step);
  }

  if (zeroCounterEl && 'IntersectionObserver' in window) {
    const zeroObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !zeroHasPlayed) {
            zeroHasPlayed = true;
            runThreeSecondZeroAnimation();
            zeroObs.disconnect();
          }
        });
      },
      { threshold: 0.35 }
    );
    zeroObs.observe(zeroCounterEl);
  }

  if (zeroSpotlight) {
    zeroSpotlight.addEventListener('click', runThreeSecondZeroAnimation);
  }

  // 6. Early Signup Form
  const STORAGE_KEY = 'sagu_india_early_signup_v1';
  const BASE_WAITLIST = 1850;
  const waitlistCountEl = document.getElementById('waitlistCount');
  const signupForm = document.getElementById('earlySignupForm');
  const signupSuccess = document.getElementById('signupSuccess');
  const formError = document.getElementById('formError');
  const memberSpotEl = document.getElementById('memberSpot');
  const successMessageEl = document.getElementById('successMessage');
  const copyInviteBtn = document.getElementById('copyInviteBtn');
  const resetSignupBtn = document.getElementById('resetSignupBtn');

  function updateWaitlistCounter(extraCount = 0) {
    if (!waitlistCountEl) return;
    waitlistCountEl.textContent = `${(BASE_WAITLIST + extraCount).toLocaleString('en-IN')}+`;
  }

  function showSignupSuccess(entry, celebrate = false) {
    if (!signupForm || !signupSuccess) return;
    signupForm.hidden = true;
    signupSuccess.hidden = false;
    if (memberSpotEl) {
      memberSpotEl.textContent = `#${entry.spot.toLocaleString('en-IN')}`;
    }
    if (successMessageEl) {
      const cityNote = entry.city ? ` in ${entry.city}` : '';
      successMessageEl.textContent = `Welcome, ${entry.firstName}! Your ${entry.platform} invite${cityNote} is reserved.`;
    }
    updateWaitlistCounter(1);
    if (celebrate) spawnScreenHeartPop(32);
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.email) {
        showSignupSuccess(parsed, false);
      }
    }
  } catch {
    // Ignore storage read failure
  }

  if (signupForm) {
    signupForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (formError) formError.hidden = true;

      const firstName = (document.getElementById('firstName')?.value || '').trim();
      const city = (document.getElementById('city')?.value || '').trim();
      const email = (document.getElementById('email')?.value || '').trim();
      const platformInput = signupForm.querySelector('input[name="platform"]:checked');
      const platform = platformInput ? platformInput.value : 'Android';

      if (!firstName) {
        if (formError) {
          formError.textContent = 'Please enter your first name.';
          formError.hidden = false;
        }
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (formError) {
          formError.textContent = 'Please enter a valid email address.';
          formError.hidden = false;
        }
        return;
      }

      const entry = {
        firstName,
        city,
        email,
        platform,
        spot: BASE_WAITLIST + Math.floor(Math.random() * 45) + 1
      };

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(entry));
      } catch {
        // Ignore storage write failure
      }

      showSignupSuccess(entry, true);
    });
  }

  if (resetSignupBtn && signupForm && signupSuccess) {
    resetSignupBtn.addEventListener('click', () => {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore
      }
      signupForm.reset();
      signupSuccess.hidden = true;
      signupForm.hidden = false;
      updateWaitlistCounter(0);
    });
  }

  if (copyInviteBtn) {
    copyInviteBtn.addEventListener('click', async () => {
      const shareText =
        'Sagu Dating India — zero paywalls on anything (₹0 forever). Good Things Start With A Hello.';
      try {
        await navigator.clipboard.writeText(`${shareText} ${window.location.href}`);
        copyInviteBtn.textContent = 'Copied!';
      } catch {
        copyInviteBtn.textContent = 'sagudating.in';
      }
      setTimeout(() => {
        copyInviteBtn.textContent = 'Copy Share Link';
      }, 2200);
    });
  }

  // 8. Minimalist FAQ Chatbot
  const chatbotLauncher = document.getElementById('chatbotLauncher');
  const chatbotWindow = document.getElementById('chatbotWindow');
  const chatbotClose = document.getElementById('chatbotClose');
  const chatbotMessages = document.getElementById('chatbotMessages');
  const chatbotQuickReplies = document.getElementById('chatbotQuickReplies');
  const chatbotForm = document.getElementById('chatbotForm');
  const chatbotInput = document.getElementById('chatbotInput');

  const faqEntries = [
    {
      label: 'Is it ₹0 free?',
      keywords: ['free', 'rupee', 'rupees', 'rs', 'inr', 'pay', 'paywall', 'price', 'cost', '₹'],
      answer: 'Yes — ₹0 forever with no paywall on anything. Likes, hellos, filters, and chats are all unlocked.'
    },
    {
      label: 'When is launch?',
      keywords: ['when', 'launch', 'coming', 'release', 'date', 'soon', 'beta'],
      answer: 'Coming soon! Early signup members get invited first to our India private beta.'
    },
    {
      label: 'Which cities?',
      keywords: ['city', 'cities', 'india', 'bengaluru', 'mumbai', 'delhi', 'hyderabad', 'pune', 'chennai', 'jaipur', 'kolkata'],
      answer: 'Launching across Bengaluru, Mumbai, Delhi NCR, Hyderabad, Pune, Chennai, Jaipur & Kolkata — add your city in the Early Signup form!'
    },
    {
      label: 'Android & iOS?',
      keywords: ['android', 'ios', 'iphone', 'play', 'app store', 'phone'],
      answer: 'Coming soon to both Android and iPhone. Choose your phone in the Early Signup form.'
    },
    {
      label: 'Is it safe?',
      keywords: ['safe', 'safety', 'fake', 'bot', 'scam', 'verify', 'privacy'],
      answer: 'Selfie verification, anti-scam protection, and privacy-first controls are built in from day one.'
    }
  ];

  function appendChatMessage(text, sender) {
    if (!chatbotMessages) return;
    const bubble = document.createElement('div');
    bubble.className = `chat-msg ${sender}`;
    bubble.textContent = text;
    chatbotMessages.appendChild(bubble);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  }

  function resolveFaqReply(query) {
    const q = query.toLowerCase();
    for (const item of faqEntries) {
      if (item.keywords.some((kw) => q.includes(kw))) return item.answer;
    }
    return 'Good things start with a hello! Ask me about our ₹0 promise, launch timeline, Indian cities, Android/iOS, or safety.';
  }

  function handleUserQuestion(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    appendChatMessage(trimmed, 'user');
    setTimeout(() => appendChatMessage(resolveFaqReply(trimmed), 'bot'), 240);
  }

  function openChatbot() {
    if (!chatbotWindow || !chatbotLauncher) return;
    chatbotWindow.hidden = false;
    chatbotLauncher.hidden = true;
    chatbotLauncher.setAttribute('aria-expanded', 'true');
    setTimeout(() => chatbotInput?.focus(), 50);
  }

  function closeChatbot() {
    if (!chatbotWindow || !chatbotLauncher) return;
    chatbotWindow.hidden = true;
    chatbotLauncher.hidden = false;
    chatbotLauncher.setAttribute('aria-expanded', 'false');
  }

  if (chatbotMessages && chatbotQuickReplies) {
    appendChatMessage('Hi! 👋 Good things start with a hello. Ask any FAQ about Sagu Dating India.', 'bot');
    faqEntries.forEach((item) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'quick-chip';
      chip.textContent = item.label;
      chip.addEventListener('click', () => handleUserQuestion(item.label));
      chatbotQuickReplies.appendChild(chip);
    });
  }

  if (chatbotLauncher) chatbotLauncher.addEventListener('click', openChatbot);
  if (chatbotClose) chatbotClose.addEventListener('click', closeChatbot);

  document.querySelectorAll('.open-chat-trigger').forEach((btn) => {
    btn.addEventListener('click', openChatbot);
  });

  if (chatbotForm && chatbotInput) {
    chatbotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = chatbotInput.value;
      chatbotInput.value = '';
      handleUserQuestion(val);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && chatbotWindow && !chatbotWindow.hidden) {
      closeChatbot();
    }
  });
})();
