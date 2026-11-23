const express = require('express');
const userController = require('../controllers/userController');
const validateUser = require("../middelwares/validateUser");


const router = express.Router();

router.post('/createuser', validateUser, userController.createUser);
router.post('/login', validateUser, userController.loginUser);





module.exports = router;