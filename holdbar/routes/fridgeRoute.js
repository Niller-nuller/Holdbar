const express = require('express');
const fridgeController = require('../controllers/userController');

const router = express.Router();

router.post('/createuser', fridgeController.createUser);





module.exports = router;