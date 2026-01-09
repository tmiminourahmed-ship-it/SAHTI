const Tesseract = require('tesseract.js');
const Ordonnance = require('../models/Ordonnance');

exports.uploadOrdonnance = async (req, res) => {
  try {
    const imagePath = req.file.path;

    const result = await Tesseract.recognize(
      imagePath,
      'fra',
      { logger: m => console.log(m) }
    );

    const extractedText = result.data.text;

    // Extraction simplifiée : lignes qui commencent par une lettre et > 3 caractères
    const medicaments = extractedText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 3 && /^[A-Za-z]/i.test(line));

    const ordonnance = new Ordonnance({
      userId: req.user.id,
      imageUrl: imagePath,
      medicaments,
    });

    await ordonnance.save();

    res.status(201).json({ message: 'Ordonnance scannée et stockée', ordonnance });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur OCR ou sauvegarde', error: err.message });
  }
};

exports.getOrdonnances = async (req, res) => {
  try {
    const ordonnances = await Ordonnance.find({ userId: req.user.id });
    res.status(200).json(ordonnances);
  } catch (err) {
    res.status(500).json({ message: 'Erreur récupération ordonnances', error: err.message });
  }
};
