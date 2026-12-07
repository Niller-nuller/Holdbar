const express = require('express');
const verify = require("../middelwares/verify");
const itemController = require('../controllers/itemController');
const {validateNotExpired} = require('../middelwares/ValidateDate');
const router = express.Router();

router.use(verify); // every route below requires a logged-in user

router.post('/', validateNotExpired(), itemController.createItem);
router.get('/', itemController.getItems);
router.get('/:id', itemController.getItem);
router.delete('/:id', itemController.deleteItem);
router.patch('/:id', validateNotExpired({required: false}), itemController.updateItem);

module.exports = router;