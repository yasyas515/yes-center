// import express module
const express = require("express");

// import Router module
const router = express.Router();
// import bcrypt
const bcrypt = require("bcrypt")
// import jwt
const jwt = require("jsonwebtoken");
//import auth
const auth = require('../middleware/auth');
// import multer
const multer = require('multer');
// session config
const secretKey = 'croco@2025/sessionfev';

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
// import user modele
const User = require("../models/user");

// *******************  Business Logic: get all users   ***************
router.get(("/"), auth, (req, res) => {
    console.log("here into BL: all users");
    User.find().then(
        (users) => {
            console.log("here users from DB", users);
            res.json({ users: users });
        }
    );
});

// *******************  Business Logic: signup   ***************
router.post(("/"), multer({ storage: storageConfig }).single('img'), (req, res) => { //save image in express
    console.log("here into business logic: signup", req.body);
    //get userdata from req
    User.findOne({ email: req.body.email }).then(
        (foundUser) => {
            console.log("here founduser from DB", foundUser);
            if (foundUser) {
                res.json({ msg: "user already exist" });
            } else {
                bcrypt.hash(req.body.pwd, 10).then(
                    (cryptedPwd) => {
                        console.log("here pwd crypted", cryptedPwd);
                        req.body.pwd = cryptedPwd;
                        req.body.photo = (req.file) ? "http://localhost:3002/myShortcut/" + req.file.filename :
                            "http://localhost:3002/myShortcut/profil.jpg";
                        let userObj = new User(req.body);
                        userObj.save( //save image in DB
                            (err, doc) => {
                                console.log("here failure", err);
                                console.log("here success", doc);
                                if (doc) {
                                    res.json({ msg: "user saved with success", user: doc });
                                } else {
                                    res.json({ msg: "error in saving user" });
                                }
                            }
                        )
                    }
                );
            }
        }
    );

});
// *******************  Business Logic: login   ***************
router.post(("/login"), (req, res) => {
    console.log("here into BL: login", req.body);
    User.findOne({ email: req.body.email }).then(
        (foundUserByEmail) => {
            console.log("here user from DB", foundUserByEmail);
            if (!foundUserByEmail) {
                res.json({ msg: "chech your email" })
            } else { //compare pwds
                bcrypt.compare(req.body.pwd, foundUserByEmail.pwd).then(
                    (pwdResult) => { //pwdResult: reponse true or false 
                        console.log("here pwd result from DB", pwdResult);
                        if (!pwdResult) { //les deux pwd non compatible
                            res.json({ msg: "check your pwd" });
                        } else {
                            let userToSend = {
                                firstName: foundUserByEmail.firstName,
                                lastName: foundUserByEmail.lastName,
                                email: foundUserByEmail.email,
                                role: foundUserByEmail.role,
                                tel: foundUserByEmail.tel,
                                pwd: foundUserByEmail.pwd,
                                id: foundUserByEmail._id,
                                photo: foundUserByEmail.photo,
                            }
                            let token = jwt.sign(userToSend, secretKey, { expiresIn: '1h' });
                            console.log("here token genéré", token);
                            res.json({ msg: "welcom", user: token });
                        }
                    }
                )
            }
        });


});

// *******************  Business Logic: get user by id   ***************
router.get(("/:id"), auth, (req, res) => {
    console.log("here into BL: get user by id");
    User.findById(req.params.id).then(
        (user) => {
            console.log("here response from DB", userObj);
            if (doc) {
                res.json({ userObj: user })
            } else {
                res.json({ msg: "no user exist !" })
            }
        }
    );
});

// *******************  Business Logic: delete user by Id   ***************
router.delete(("/:id"), auth, (req, res) => {
    console.log("here into BL: delete user");
    User.deleteOne({ _id: req.params.id }).then(
        (user) => {
            console.log("here response from DB", user);
            if (user.deletedCount == 1) {
                res.json({ msg: "user deleted with success" })
            } else {
                res.json({ msg: "user not deleted, Try again !" })
            }
        }
    );
});

// *******************  Business Logic: edit user   ***************
router.put("/", auth, multer({ storage: storageConfig }).single('photo'), (req, res) => {
    console.log("here into B.L edit user", req.body);
    console.log("req.file", req.file);

    let user = {
        id: req.body.id,
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        email: req.body.email,
        tel: req.body.tel,
        cPwd: req.body.cPwd, // current password
        nPwd: req.body.nPwd, // new password
        role: req.body.role,
        photo: req.file
    };
    console.log("here user", user);

    User.findOne({ _id: user.id }).then((updUser) => {
        console.log("here user to update from DB", updUser);

        // si l'user veut changer le mot de passe
        if (user.nPwd && user.cPwd) {
            bcrypt.compare(user.cPwd, updUser.pwd).then((matchPwd) => {
                if (!matchPwd) {
                    res.json({ msg: "Password not match ! try again" });
                }
                else {
                    bcrypt.hash(user.nPwd, 10).then((nPwdHash) => {
                        updUser.pwd = nPwdHash;

                        // maj des autres champs
                        updUser.firstName = user.firstName || updUser.firstName;
                        updUser.lastName = user.lastName || updUser.lastName;
                        updUser.tel = user.tel || updUser.tel;
                        updUser.photo = req.file.filename || updUser.photo;  // ajout de la photo

                        updUser.save().then((updatedUser) => {
                            let userToSend = {
                                id: updatedUser._id,
                                firstName: updatedUser.firstName,
                                lastName: updatedUser.lastName,
                                email: updatedUser.email,
                                tel: updatedUser.tel,
                                pwd: updatedUser.pwd,
                                role: updatedUser.role,
                                photo: updatedUser.photo

                            };
                            console.log("here usertosend", userToSend);

                            let token = jwt.sign(userToSend, secretKey, { expiresIn: "1h" });
                            res.json({ msg: "User edited with success (with password)", token });
                        });
                    });
                }

            });

        } else {
            // cas où pas de changement de mot de passe
            updUser.firstName = user.firstName || updUser.firstName;
            updUser.lastName = user.lastName || updUser.lastName;
            updUser.tel = user.tel || updUser.tel;
            updUser.photo = req.file.filename || updUser.photo;  // ajout de la photo

            updUser.save().then((updatedUser) => {
                let userToSend = {
                    id: updatedUser._id,
                    firstName: updatedUser.firstName,
                    lastName: updatedUser.lastName,
                    email: updatedUser.email,
                    tel: updatedUser.tel,
                    pwd: updatedUser.pwd,
                    role: updatedUser.role,
                    photo: updatedUser.photo
                };
                console.log("here usertosend", userToSend);

                let token = jwt.sign(userToSend, secretKey, { expiresIn: "1h" });
                res.json({ msg: "User edited with success", token });
            });
        }
    });
});


module.exports = router;