const mongoose = require('mongoose');

const elokuvaSchema = new mongoose.Schema({
  nimi: { type: String, required: true },
  ohjaaja: String,
  arvosana: { type: Number, min: 1, max: 5 }
});

module.exports = mongoose.model('Elokuva', elokuvaSchema, 'elokuvat');
