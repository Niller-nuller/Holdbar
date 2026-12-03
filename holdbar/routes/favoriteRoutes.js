const express = require('express');
const verify = require('../middelwares/verify');
const favoriteController = require('../controllers/favoriteController');

const router = express.Router();

router.use(verify);

router.post('/', favoriteController.addFavorite);
router.get('/', favoriteController.getFavorites);
router.delete('/:mealId', favoriteController.removeFavorite);

module.exports = router;