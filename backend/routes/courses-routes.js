// import express module
const express = require("express");

// import Router module
const router = express.Router();
//import auth
const auth = require('../middleware/auth');
// import multer
const multer = require('multer');
// definir les types de media acceptés 
const MIME_TYPE = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg'
}
const storageConfig = multer.diskStorage({
    // destination
    destination: (req, file, cb) => {
        const isValid = MIME_TYPE[file.mimetype];//file: fichier recup du req, mimetype: attribut du fichier
        if (isValid) {
            cb(null, 'backend/images')
        }
    },
    filename: (req, file, cb) => {
        const name = file.originalname.toLowerCase().split(' ').join('-');
        const extension = MIME_TYPE[file.mimetype];
        const imgName = name + '-' + Date.now() + '-yescenter-' + '.' +
            extension;
        cb(null, imgName);
    }
});
// import Course modele
const Course = require('../models/course');

// *******************  Business Logic: get all courses   ***************
router.get(("/"), (req, res) => {
    console.log("here into BL: all courses");
    Course.find().then(
        (data) => {
            console.log("here courses fromDB", data);
            res.json({ courses: data });
        }
    );

});

// *******************  Business Logic: addcourse   ***************
router.post(("/"), auth, multer({ storage: storageConfig }).single('photo'), (req, res) => {
    console.log("here into BL: addcourse", req.body);
    req.body.photo = "http://localhost:3002/myShortcut/" + req.file.filename;
    let courseObj = new Course(req.body);
    console.log("here object", courseObj);
    req.body.photo = (req.file) ? "http://localhost:3002/myShortcut/" + req.file.filename :
        "http://localhost:3002/myShortcut/course-1.jpg";
    // save object into DB
    courseObj.save((err, doc) => {
        console.log("here error", err);
        console.log("here success", doc);
        if (doc) {
            // return response
            res.json({ msg: "course added with success" });
        } else {
            // return response
            res.json({ msg: "error in saving course" });
        }

    });
});

// *******************  Business Logic: get course by id   ***************
router.get(("/:id"), (req, res) => {
    console.log("here into BL: get course by id");
    Course.findById(req.params.id).then(
        (data) => {
            console.log("here response from DB", data);
            if (data) {
                res.json({ courseObj: data })
            } else {
                res.json({ msg: "not course exist !" })
            }
        }
    );


});

// *******************  Business Logic: delete course by id   ***************
router.delete(("/:id"), auth, (req, res) => {
    console.log("here into BL: delete course");
    Course.deleteOne({ _id: req.params.id }).then(
        (data) => {
            console.log("here response from DB", data);
            if (data.deletedCount == 1) {
                res.json({ msg: "course deleted with success" })
            } else {
                res.json({ msg: "course not deleted, Try again !" })
            }
        }
    );
});

// *******************  Business Logic: edit course   ***************
router.put(("/"), auth, multer({ storage: storageConfig }).single('photo'), (req, res) => {
    let courseData = {
        name: req.body.name,
        cat: req.body.cat,
        niveau: req.body.niveau,
        duree: req.body.duree,
        prixTTC: req.body.prixTTC,
        ht: req.body.ht,
        tva: req.body.tva,
        description: req.body.description,
        photo: req.file
    };
    if (req.file) {
        courseData.photo = 'http://localhost:3002/myShortcut/' + req.file.filename;
    }
    console.log("here course", courseData);
    console.log("here into BL: edit course", req.body);
    Course.updateOne({ _id: req.body.id }, courseData).then(
        (data) => {
            console.log("here response from DB", data);
            if (data.nModified == 1) {
                res.json({ msg: "course edited with success" })
            } else {
                res.json({ msg: "course not edited, Try again !" })
            }
        }
    );
});


module.exports = router;