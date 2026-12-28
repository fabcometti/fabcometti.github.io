// Tracker di attività della home: un quadratino al giorno, del colore dei programmi a cui ho lavorato.
// I giorni arrivano da attivita.json, scritto da .github/attivita.sh.
const SETTIMANE = 26;
const GIORNO = 86400000;
const PROGRAMMI = { VulzBudget: 'budget', VulzJournal: 'journal', VulzArchive: 'archive' }; // nome: classe del colore

// Le date sono a mezzanotte UTC, così l'ora legale non sposta i giorni
const scrivi = (data, opzioni) => data.toLocaleDateString('it-IT', { timeZone: 'UTC', ...opzioni });
const esteso = data => scrivi(data, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const elenco = new Intl.ListFormat('it');

function crea(tag, classe, testo = '') {
  const elemento = document.createElement(tag);
  elemento.className = classe;
  elemento.textContent = testo;
  return elemento;
}

function disegna(sezione, attivita) {
  const griglia = sezione.querySelector('.griglia');
  const dettaglio = sezione.querySelector('.dettaglio');
  const adesso = new Date();
  const oggi = Date.UTC(adesso.getFullYear(), adesso.getMonth(), adesso.getDate());
  const lunedi = oggi - (new Date(oggi).getUTCDay() + 6) % 7 * GIORNO;
  const inizio = lunedi - (SETTIMANE - 1) * 7 * GIORNO;
  const conteggi = {};
  let ultimo = '';

  function metti(elemento, riga, colonna) {
    elemento.style.gridArea = `${riga} / ${colonna}`;
    griglia.append(elemento);
  }
  // La prima voce sta sulla riga dei mesi; anche quelle vuote coprono le caselle che scorrono sotto
  ['', 'lun', '', 'mer', '', 'ven', '', ''].forEach((nome, i) => metti(crea('span', 'etichetta', nome), 1 + i, 1));

  for (let n = 0; inizio + n * GIORNO <= oggi; n++) {
    const data = new Date(inizio + n * GIORNO);
    const colonna = 2 + Math.floor(n / 7);
    // Il mese si scrive sulla settimana che contiene il giorno 1
    if (data.getUTCDate() === 1) metti(crea('span', 'etichetta mese', scrivi(data, { month: 'short' })), 1, colonna);

    const chiave = data.toISOString().slice(0, 10);
    const nomi = Object.keys(PROGRAMMI).filter(nome => attivita[nome]?.includes(chiave));
    const quadratino = crea('span', 'giorno');
    for (const nome of nomi) {
      quadratino.append(crea('i', PROGRAMMI[nome]));
      conteggi[nome] = (conteggi[nome] ?? 0) + 1;
    }
    quadratino.dataset.testo = `${esteso(data)}: ${nomi.length ? elenco.format(nomi) : 'nessuna attività'}`;
    if (nomi.length) ultimo = `Ultima attività, ${quadratino.dataset.testo}`;
    metti(quadratino, 2 + n % 7, colonna);
  }

  for (const [nome, classe] of Object.entries(PROGRAMMI)) {
    const voce = crea('li', classe);
    const giorni = conteggi[nome] ?? 0;
    voce.append(crea('i', ''), crea('b', '', nome), crea('span', '', giorni === 1 ? '1 giorno' : `${giorni} giorni`));
    sezione.querySelector('.legenda').append(voce);
  }

  dettaglio.textContent = ultimo;
  griglia.addEventListener('pointerover', evento => {
    dettaglio.textContent = evento.target.closest('.giorno')?.dataset.testo ?? ultimo;
  });
  griglia.addEventListener('pointerleave', evento => {
    // Col dito il giorno toccato resta scritto
    if (evento.pointerType === 'mouse') dettaglio.textContent = ultimo;
  });
  sezione.hidden = false;
  griglia.scrollLeft = griglia.scrollWidth; // dove non ci sta tutto (telefono) si parte da oggi
}

// Senza dati la sezione resta nascosta
fetch('attivita.json', { cache: 'no-cache' })
  .then(risposta => risposta.ok ? risposta.json() : Promise.reject(risposta.status))
  .then(attivita => disegna(document.querySelector('.attivita'), attivita))
  .catch(errore => console.error('Attività non disponibile:', errore));
