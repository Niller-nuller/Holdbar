const express = require('express');
const mealController = require('../controllers/mealController.js');
const validateMealName = require('../middelwares/validateMealName.js');

const router = express.Router();

router.get('/', mealController.getMeals);
router.get('/:name', validateMealName, mealController.getMealsByName);

module.exports = router;
