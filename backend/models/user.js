const mongoose = require("mongoose");


const userSchema = mongoose.Schema({

    firstName: String,
    lastName: String,
    email: String,
    pwd: String,
    tel: String,
    adresse: String,
    role: { type: String, enum: ['client', 'agent', 'admin'] },
    photo: String, //File path

    documentsId: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Documents"
    }]
});

const user = mongoose.model("User", userSchema);

module.exports = user;