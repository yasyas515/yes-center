const mongoose = require("mongoose");


const courseSchema = mongoose.Schema({

    name: String,
    description: String,
    ht: String,
    tva: String,
    prixTTC: String,
    duree: String,
    niveau: String,
    cat: String,
    date: String,
    photo: String,
   
});

const course = mongoose.model("Course", courseSchema);

module.exports = course;