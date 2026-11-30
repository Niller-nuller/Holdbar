const express = require('express');
const itemController = require('../controllers/itemController');



const router = express.Router();

router.post('/item', itemController.createItem);
router.get('/item', itemController.getAllItems);




module.exports = router;