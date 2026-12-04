const express = require('express');
const verify = require("../middelwares/verify");
const itemController = require('../controllers/itemController');

const router = express.Router();

router.use(verify); // every route below requires a logged-in user

router.post('/', itemController.createItem);
router.get('/', itemController.getItems);
router.get('/ingredients', itemController.getIngredients);
router.get('/:id', itemController.getItem);
router.delete('/:id', itemController.deleteItem);
router.patch('/:id', itemController.updateItem);

module.exports = router;