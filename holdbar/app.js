const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();
const fridgeRoutes = require('./routes/fridgeRoute.js')
const mealRoutes = require('./routes/mealRoute.js')

const app = express();
app.use(morgan('dev'));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.get('/meals', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'html', 'meals.html'));
});
app.use('/api/meals', mealRoutes);
app.use('/api', fridgeRoutes);



module.exports = {app, mongoose};