const express = require('express');
const userController = require('../controllers/userController');
const validateUser = require("../middelwares/validateUser");
const Verify  = require("../middelwares/verify");


const router = express.Router();

router.post('/createuser', validateUser, userController.createUser);
router.post('/login', validateUser, userController.loginUser);
router.get('/me', Verify, userController.getMe);
router.post('/logout', userController.logoutUser)




module.exports = router;