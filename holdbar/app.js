const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');
require('dotenv').config();
const userRoutes = require('./routes/userRoute.js')
const mealRoutes = require('./routes/mealRoute.js')
const cookieParser = require('cookie-parser');

const app = express();
app.use(morgan('dev'));
app.use(cookieParser());
app.use(express.json());
app.use('/api/meals', mealRoutes);
app.use('/api/users', userRoutes);



module.exports = {app, mongoose};