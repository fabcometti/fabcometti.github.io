// Novità delle versioni, in fondo alla pagina di un'app.
// I testi stanno in novita.json accanto alla pagina: è la copia di ReleaseNotes.json del programma, da rifare a ogni rilascio.
const RECENTI = 3; // le altre versioni stanno sotto «Versioni precedenti»
const DISPOSITIVI = { pc: 'PC', phone: 'telefono' };

function crea(tag, classe, ...contenuto) {
  const elemento = document.createElement(tag);
  elemento.className = classe;
  elemento.append(...contenuto);
  return elemento;
}

const data = giorno => new Date(giorno).toLocaleDateString('it-IT', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });

function novita({ summary, details, devices }, conDispositivi) {
  const frase = [summary];
  // Senza indicazione vale solo per il PC, come nell'app
  if (conDispositivi) frase.push(' ', crea('small', '', (devices ?? ['pc']).map(nome => DISPOSITIVI[nome]).join(' e ')));
  if (!details) return crea('li', '', ...frase);
  return crea('li', '', crea('details', 'spiegazione', crea('summary', '', ...frase), crea('p', '', details)));
}

function versione({ version, date, dateTo, note, changes }, conDispositivi) {
  const quando = dateTo ? `dal ${data(date)} al ${data(dateTo)}` : data(date);
  const scheda = crea('details', 'rilascio', crea('summary', '', crea('strong', '', version), ' ', crea('span', '', quando)));
  if (note) scheda.append(crea('p', 'nota', note));
  scheda.append(crea('ul', '', ...changes.map(voce => novita(voce, conDispositivi))));
  return scheda;
}

function disegna(sezione, versioni) {
  const conDispositivi = versioni.some(una => una.changes.some(voce => voce.devices));
  const schede = versioni.map(una => versione(una, conDispositivi));
  schede[0].open = true;
  sezione.append(...schede.slice(0, RECENTI));
  if (schede.length > RECENTI) {
    sezione.append(crea('details', 'precedenti', crea('summary', '', `Versioni precedenti (${schede.length - RECENTI})`), ...schede.slice(RECENTI)));
  }
  sezione.hidden = false;
}

// Senza dati la sezione resta nascosta
fetch('novita.json', { cache: 'no-cache' })
  .then(risposta => risposta.ok ? risposta.json() : Promise.reject(risposta.status))
  .then(dati => disegna(document.querySelector('.novita'), dati.versions ?? dati))
  .catch(errore => console.error('Novità non disponibili:', errore));
