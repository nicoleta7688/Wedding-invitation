/* ---------- Plicul de deschidere ---------- */
(function () {
  const screen = document.getElementById('envelopeScreen');
  const env = document.getElementById('envelope');
  const hero = document.querySelector('.hero');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let opened = false;

  function startHero() {
    requestAnimationFrame(() => hero.classList.add('ready'));
  }

  // dacă invitația a fost deja deschisă în această sesiune, nu mai arătăm plicul
  // let seen = false;
  // try {
  //   seen = sessionStorage.getItem('invite-opened') === '1';
  // } catch (e) {}
  // if (seen || location.hash) {
  //   screen.remove();
  //   startHero();
  //   return;
  // }

  document.documentElement.classList.add('locked');

  function open() {
    if (opened) return;
    opened = true;
    try {
      sessionStorage.setItem('invite-opened', '1');
    } catch (e) {}
    const t = reduce ? 0 : 1;
    screen.classList.add('opening');
    env.classList.add('open');
    setTimeout(() => env.classList.add('rise'), 1900 * t);
    // După animația plicului, apare fotografia nașei
    setTimeout(() => {
      screen.remove();
      document.documentElement.classList.remove('locked');

      const prank = document.getElementById('prankScreen');
      prank.classList.add('show');

      startHero();

      // După 4 secunde dispare fotografia
      setTimeout(() => {
        prank.style.opacity = '0';

        setTimeout(() => {
          prank.remove();
        }, 700);
      }, 4000);
    }, 2500 * t);
  }
  env.addEventListener('click', open);
})();

/* ---------- Navigare ---------- */
(function () {
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  const hero = document.querySelector('.hero');
  function onScroll() {
    nav.classList.toggle('scrolled', window.scrollY > hero.offsetHeight - 90);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('menu-open');
    toggle.setAttribute('aria-expanded', open);
    document.documentElement.classList.toggle('locked', open);
  });
  document.querySelectorAll('.nav-links a').forEach((a) =>
    a.addEventListener('click', () => {
      nav.classList.remove('menu-open');
      toggle.setAttribute('aria-expanded', false);
      document.documentElement.classList.remove('locked');
    }),
  );
})();

/* ---------- Animații la scroll ---------- */
(function () {
  const els = document.querySelectorAll('[data-reveal]');
  if (!('IntersectionObserver' in window)) {
    els.forEach((e) => e.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
  );
  els.forEach((e) => io.observe(e));
})();

/* ---------- Numărătoare inversă ---------- */
const wedding = new Date('2027-05-22T17:00:00+02:00').getTime();
const pad = (n) => String(n).padStart(2, '0');
function tick() {
  const safe = Math.max(0, wedding - Date.now());
  document.getElementById('days').textContent = Math.floor(safe / 86400000);
  document.getElementById('hours').textContent = pad(Math.floor((safe % 86400000) / 3600000));
  document.getElementById('minutes').textContent = pad(Math.floor((safe % 3600000) / 60000));
  document.getElementById('seconds').textContent = pad(Math.floor((safe % 60000) / 1000));
}
tick();
setInterval(tick, 1000);

/* ---------- RSVP ---------- */
// const RSVP_EMAIL = 'nicutabors@gmail.com';
// const form = document.getElementById('rsvpForm');
// const msg = document.getElementById('formMessage');
// const guestsField = document.getElementById('guestsField');

// form.querySelectorAll('input[name=attendance]').forEach((r) =>
//   r.addEventListener('change', () => {
//     guestsField.classList.toggle('is-disabled', r.checked && r.value.startsWith('Din'));
//   }),
// );

// form.addEventListener('submit', function (e) {
//   e.preventDefault();
//   const name = document.getElementById('guestName').value.trim();
//   const choice = form.querySelector('input[name=attendance]:checked');
//   if (!name) {
//     msg.textContent = 'Te rugăm să ne spui numele tău.';
//     document.getElementById('guestName').focus();
//     return;
//   }
//   if (!choice) {
//     msg.textContent = 'Te rugăm să alegi dacă vei fi alături de noi.';
//     return;
//   }
//   const attending = !choice.value.startsWith('Din');
//   const guests = document.getElementById('guests').value;
//   const note = document.getElementById('message').value.trim();

//   const subject = encodeURIComponent('Confirmare RSVP — Nunta Vitalie & Nicoleta');
//   let text = 'Nume: ' + name + '\nConfirmare: ' + choice.value;
//   if (attending) text += '\nNumăr de persoane: ' + guests;
//   if (note) text += '\nMesaj: ' + note;
//   const body = encodeURIComponent(text);

//   window.location.href = 'mailto:' + RSVP_EMAIL + '?subject=' + subject + '&body=' + body;
//   msg.textContent = attending
//     ? 'Mulțumim! Abia așteptăm să sărbătorim împreună.'
//     : 'Mulțumim că ne-ai anunțat. Ne vei lipsi!';
// });

/* ---------- RSVP ---------- */

const GOOGLE_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbzQRkmUdO9oEyEqZhRcaZkL1SoFhcbT95nVq4D_fXroNueYVLlA7HyHBYbriVjfHTZecQ/exec';

const form = document.getElementById('rsvpForm');
const msg = document.getElementById('formMessage');
const guestsField = document.getElementById('guestsField');
const submitButton = form.querySelector('button[type="submit"]');

// Ascundem/selectăm numărul de persoane în funcție de participare
form.querySelectorAll('input[name="attendance"]').forEach((radio) => {
  radio.addEventListener('change', () => {
    const attending = radio.value === 'Da, voi participa';

    if (radio.checked) {
      guestsField.classList.toggle('is-disabled', !attending);
    }
  });
});

// Trimiterea formularului
form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const name = document.getElementById('guestName').value.trim();

  const choice = form.querySelector('input[name="attendance"]:checked');

  const guests = document.getElementById('guests').value;
  const note = document.getElementById('message').value.trim();

  if (!name) {
    msg.textContent = 'Te rugăm să ne spui numele tău.';
    document.getElementById('guestName').focus();
    return;
  }

  if (!choice) {
    msg.textContent = 'Te rugăm să alegi dacă vei fi alături de noi.';
    return;
  }

  const attending = choice.value === 'Da, voi participa';

  const data = {
    name: name,
    attendance: choice.value,
    guests: attending ? guests : 0,
    message: note,
  };

  submitButton.disabled = true;
  submitButton.textContent = 'Se trimite...';

  try {
    await fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(data),
    });

    msg.textContent = attending
      ? 'Mulțumim! Abia așteptăm să sărbătorim împreună!'
      : 'Mulțumim că ne-ai anunțat. Ne vei lipsi!';

    form.reset();
    guestsField.classList.remove('is-disabled');
  } catch (error) {
    msg.textContent = 'A apărut o problemă. Te rugăm să încerci din nou.';
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = 'Trimite confirmarea';
  }
});
