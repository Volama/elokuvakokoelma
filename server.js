//ota mongoose käyttöön
const mongoose = require('mongoose');

//ota express web-palvelin käyttöön
const express = require('express');
const app = express();

//bodyparser käyttöön lomakkeen käsittelyä varten
const bodyparser = require('body-parser')

//ota mongodb käyttöön
const mongodb = require('mongodb');

//Aseta määritykset express-palvelimelle ja otetaan käyttöön public-tiedosto
app.use(express.static('public'));
//Bodyparser käyttöön expressissä
app.use(bodyparser.urlencoded({extended:false}));
//JSON-datan lukeminen (front.js lähettää tiedot JSON-muodossa)
app.use(express.json());

//Tietokantayhteyden avaus - salasanat erillisestä tiedostosta. env-tiedoston käyttö
require("dotenv").config();
mongoose.connect(process.env.MONGODB_URI);

//Luodaan vakio tietokantayhteydelle
const db = mongoose.connection
//Näytä ilmoitus, jos yhteys on ok. Jos tämä ei toimi, niin tarkista IP mongodb:stä
db.once('open', function(){
    console.log('Tietokantayhteys avattu');
})

//Ota elokuvaschema käyttöön
const Elokuva = require('./elokuvaSchema.js')

//C (Create): lisää uusi elokuva
app.post('/elokuvat', async function(req, res){
    try {
        const uusi = new Elokuva(req.body);
        await uusi.save();
        res.json(uusi);
    } catch (virhe) {
        console.log('Virhe lisäyksessä:', virhe.message);
        res.status(500).json({virhe: virhe.message});
    }
});

//R (Read): hae kaikki elokuvat
app.get('/elokuvat', async function(req, res){
    try {
        const elokuvat = await Elokuva.find();
        res.json(elokuvat);
    } catch (virhe) {
        console.log('Virhe haussa:', virhe.message);
        res.status(500).json({virhe: virhe.message});
    }
});

//U (Update): päivitä elokuva id:n perusteella
app.put('/elokuvat/:id', async function(req, res){
    try {
        const paivitetty = await Elokuva.findByIdAndUpdate(req.params.id, req.body, {new: true});
        res.json(paivitetty);
    } catch (virhe) {
        console.log('Virhe päivityksessä:', virhe.message);
        res.status(500).json({virhe: virhe.message});
    }
});

//D (Delete): poista elokuva id:n perusteella
app.delete('/elokuvat/:id', async function(req, res){
    try {
        await Elokuva.findByIdAndDelete(req.params.id);
        res.json({viesti: 'Poistettu'});
    } catch (virhe) {
        console.log('Virhe poistossa:', virhe.message);
        res.status(500).json({virhe: virhe.message});
    }
});

//Kaikki muu koodi tulee ennen tätä
const server = app.listen(8080, function(){
    console.log('Palvelin käynnissä: localhost:8080');
});
//Selaimessa palvelua pystyy testaamaan osoitteessa localhost:8080