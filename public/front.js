// Haetaan tarvittavat elementit sivulta
const viesti = document.getElementById('viesti');
const listaNayta = document.getElementById('listaNayta');
const listaPaivita = document.getElementById('listaPaivita');
const listaPoista = document.getElementById('listaPoista');
const lisaaLomake = document.getElementById('lisaaLomake');
const paivitaLomake = document.getElementById('paivitaLomake');

// Tähän tallennetaan päivitettävän elokuvan id
let muokattavaId = null;

// Näyttää hetken ilmoituksen käyttäjälle
function naytaViesti(teksti) {
  viesti.textContent = teksti;
  setTimeout(function () {
    viesti.textContent = '';
  }, 3000);
}

// Vaihtaa näkyvän osan sivupalkin valinnan mukaan
function vaihdaNakyma(nimi) {
  document.querySelectorAll('.nakyma').forEach(function (osio) {
    osio.classList.add('piilossa');
  });
  document.getElementById(nimi).classList.remove('piilossa');

  document.querySelectorAll('.valikkoNappi').forEach(function (nappi) {
    nappi.classList.toggle('aktiivinen', nappi.dataset.nakyma === nimi);
  });
}

// Sivupalkin painikkeet
document.querySelectorAll('.valikkoNappi').forEach(function (nappi) {
  nappi.addEventListener('click', function () {
    vaihdaNakyma(nappi.dataset.nakyma);
  });
});

// Elokuvan teksti listaan
function elokuvanTeksti(elokuva) {
  return elokuva.nimi + ' – ' +
    (elokuva.ohjaaja || 'ohjaaja ei tiedossa') +
    ' – arvosana: ' + (elokuva.arvosana || '-');
}

// R (Read): hae elokuvat palvelimelta ja näytä ne kolmessa listassa
async function haeElokuvat() {
  const vastaus = await fetch('/elokuvat');
  if (!vastaus.ok) {
    naytaViesti('Elokuvien haku epäonnistui');
    return;
  }
  const elokuvat = await vastaus.json();

  listaNayta.innerHTML = '';
  listaPaivita.innerHTML = '';
  listaPoista.innerHTML = '';

  elokuvat.forEach(function (elokuva) {
    // Näytä-lista
    const liNayta = document.createElement('li');
    liNayta.textContent = elokuvanTeksti(elokuva);
    listaNayta.appendChild(liNayta);

    // Päivitä-lista, jossa on Valitse-painike
    const liPaivita = document.createElement('li');
    const tekstiPaivita = document.createElement('span');
    tekstiPaivita.textContent = elokuvanTeksti(elokuva);
    const valitseNappi = document.createElement('button');
    valitseNappi.textContent = 'Valitse';
    valitseNappi.onclick = function () { valitseMuokattavaksi(elokuva); };
    liPaivita.appendChild(tekstiPaivita);
    liPaivita.appendChild(valitseNappi);
    listaPaivita.appendChild(liPaivita);

    // Poista-lista, jossa on Poista-painike
    const liPoista = document.createElement('li');
    const tekstiPoista = document.createElement('span');
    tekstiPoista.textContent = elokuvanTeksti(elokuva);
    const poistaNappi = document.createElement('button');
    poistaNappi.textContent = 'Poista';
    poistaNappi.onclick = function () { poistaElokuva(elokuva); };
    liPoista.appendChild(tekstiPoista);
    liPoista.appendChild(poistaNappi);
    listaPoista.appendChild(liPoista);
  });
}

// C (Create): lisää uusi elokuva
lisaaLomake.addEventListener('submit', async function (e) {
  e.preventDefault();

  const arvosanaTeksti = document.getElementById('lisaaArvosana').value;
  const elokuva = {
    nimi: document.getElementById('lisaaNimi').value,
    ohjaaja: document.getElementById('lisaaOhjaaja').value,
    arvosana: arvosanaTeksti === '' ? null : Number(arvosanaTeksti)
  };

  const vastaus = await fetch('/elokuvat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(elokuva)
  });

  if (vastaus.ok) {
    lisaaLomake.reset();
    naytaViesti('Elokuva lisätty');
    await haeElokuvat();
    vaihdaNakyma('nayta');
  } else {
    naytaViesti('Lisäys epäonnistui');
  }
});

// U (Update): täytä päivityslomake valitun elokuvan tiedoilla
function valitseMuokattavaksi(elokuva) {
  document.getElementById('paivitaNimi').value = elokuva.nimi;
  document.getElementById('paivitaOhjaaja').value = elokuva.ohjaaja || '';
  document.getElementById('paivitaArvosana').value = elokuva.arvosana || '';
  muokattavaId = elokuva._id;
  paivitaLomake.classList.remove('piilossa');
  paivitaLomake.scrollIntoView({ behavior: 'smooth' });
}
// U (Update): tallenna muutokset
paivitaLomake.addEventListener('submit', async function (e) {
  e.preventDefault();

  const arvosanaTeksti = document.getElementById('paivitaArvosana').value;
  const elokuva = {
    nimi: document.getElementById('paivitaNimi').value,
    ohjaaja: document.getElementById('paivitaOhjaaja').value,
    arvosana: arvosanaTeksti === '' ? null : Number(arvosanaTeksti)
  };

  const vastaus = await fetch('/elokuvat/' + muokattavaId, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(elokuva)
  });

  if (vastaus.ok) {
    muokattavaId = null;
    paivitaLomake.classList.add('piilossa');
    naytaViesti('Elokuva päivitetty');
    await haeElokuvat();
    vaihdaNakyma('nayta');
  } else {
    naytaViesti('Päivitys epäonnistui');
  }
});

// D (Delete): poista elokuva
async function poistaElokuva(elokuva) {
  if (!confirm('Poistetaanko elokuva "' + elokuva.nimi + '"?')) {
    return;
  }

  const vastaus = await fetch('/elokuvat/' + elokuva._id, { method: 'DELETE' });

  if (vastaus.ok) {
    naytaViesti('Elokuva poistettu');
    haeElokuvat();
  } else {
    naytaViesti('Poisto epäonnistui');
  }
}

// Näytä elokuvat heti, kun sivu avataan
haeElokuvat();