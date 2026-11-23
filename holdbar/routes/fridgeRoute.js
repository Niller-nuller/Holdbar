const express = require('express');
const userController = require('../controllers/userController');
const validateUser = require("../middelwares/validateUser");
const

const router = express.Router();

router.post('/createuser', validateUser, userController.createUser);





module.exports = router;