const express = require('express');
const mealController = require('../controllers/mealController.js');
const validateMealName = require('../middelwares/validateMealName.js');
const validateMealCategory = require('../middelwares/validateMealCategory.js');

const router = express.Router();

router.get('/', mealController.getMeals);
router.get('/category/:category', validateMealCategory, mealController.getMealsByCategory);
router.get('/:name', validateMealName, mealController.getMealsByName);

module.exports = router;
