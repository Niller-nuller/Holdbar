const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');
require('dotenv').config();
const fridgeRoutes = require('./routes/fridgeRoute.js')
const mealRoutes = require('./routes/mealRoute.js')

const app = express();
app.use(morgan('dev'));
app.use(express.json());
app.use('/api/meals', mealRoutes);
app.use('/api', fridgeRoutes);



module.exports = {app, mongoose};