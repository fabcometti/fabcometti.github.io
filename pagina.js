// Pagina di un'app: scelta Desktop/Mobile (se c'è) e mockup con le schermate a carosello.
const PAUSA = 3000;
const radice = document.documentElement;
const pocoMovimento = matchMedia('(prefers-reduced-motion: reduce)');

function mostra(mockup, scelta, scorre) {
  const immagini = [...mockup.querySelectorAll('[data-schermata]')];
  const entra = immagini.find(foto => foto.dataset.schermata === scelta);
  const esce = immagini.find(foto => !foto.hidden && !foto.classList.contains('esce'));
  if (entra === esce) return;

  // Chiude uno scorrimento ancora in corso
  for (const foto of immagini) {
    foto.getAnimations().forEach(animazione => animazione.cancel());
    foto.classList.remove('esce');
    foto.hidden = foto !== entra;
  }
  if (scorre && !pocoMovimento.matches) {
    const tempi = { duration: 600, easing: 'cubic-bezier(.4, 0, .2, 1)' };
    esce.hidden = false;
    esce.classList.add('esce');
    entra.animate([{ transform: 'translateX(100%)' }, { transform: 'none' }], tempi);
    esce.animate([{ transform: 'none' }, { transform: 'translateX(-100%)' }], tempi).onfinish = () => {
      esce.hidden = true;
      esce.classList.remove('esce');
    };
  }

  const voci = mockup.querySelector('.voci');
  for (const voce of voci.children) {
    const attiva = voce.dataset.mostra === scelta;
    voce.setAttribute('aria-pressed', attiva);
    // Sul telefono le voci sono una striscia: scorre solo lei, non la pagina
    if (attiva) voci.scrollTo({ left: voce.offsetLeft - voci.offsetLeft, behavior: pocoMovimento.matches ? 'auto' : 'smooth' });
  }
}

function avanti(mockup) {
  const voci = [...mockup.querySelectorAll('.voci button')];
  const attuale = voci.findIndex(voce => voce.getAttribute('aria-pressed') === 'true');
  mostra(mockup, voci[(attuale + 1) % voci.length].dataset.mostra, true);
}

// Ogni 3 secondi scorre il mockup visibile, finché qualcuno non sceglie una schermata
let carosello;
function avviaCarosello() {
  clearInterval(carosello);
  carosello = setInterval(() => {
    const mockup = [...document.querySelectorAll('.mockup')].find(uno => uno.offsetParent);
    if (mockup && !mockup.dataset.fermo && !document.hidden) avanti(mockup);
  }, PAUSA);
}

for (const mockup of document.querySelectorAll('.mockup')) {
  mockup.addEventListener('click', evento => {
    const pulsante = evento.target.closest('[data-mostra]');
    if (!pulsante) return;
    mockup.dataset.fermo = 'si';
    mostra(mockup, pulsante.dataset.mostra, false);
  });
}

function scegliVista(vista) {
  radice.dataset.vista = vista;
  for (const pulsante of document.querySelectorAll('.scelta button')) {
    pulsante.setAttribute('aria-pressed', pulsante.dataset.vista === vista);
  }
  avviaCarosello();
}

for (const pulsante of document.querySelectorAll('.scelta button')) {
  pulsante.addEventListener('click', () => {
    scegliVista(pulsante.dataset.vista);
    history.replaceState(null, '', '#' + pulsante.dataset.vista);
  });
}
if (radice.dataset.vista) scegliVista(radice.dataset.vista);
else avviaCarosello();
