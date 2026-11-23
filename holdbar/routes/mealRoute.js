const express = require('express');
const mealController = require('../controllers/mealController.js');

const router = express.Router();

router.get('/', mealController.getMeals);

module.exports = router;
