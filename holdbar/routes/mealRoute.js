const express = require('express');
const mealController = require('../controllers/mealController.js');
const validateMealName = require('../middelwares/validateMealName.js');
const validateMealCategory = require('../middelwares/validateMealCategory.js');
const validateMealId = require('../middelwares/validateMealId.js');
const verify = require("../middelwares/verify");
const router = express.Router();

router.get('/', mealController.getMeals);
router.get('/category/:category', validateMealCategory, mealController.getMealsByCategory);
router.get('/mealSuggestions',verify, mealController.getMealBasedOnFridge);
router.get('/translation', mealController.getTranslation);
router.get('/details/:id', validateMealId, mealController.getMealDetails);
router.get('/:name', validateMealName, mealController.getMealsByName);
module.exports = router;
