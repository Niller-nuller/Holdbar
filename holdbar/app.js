const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');
const fridgeRoutes = require('./routes/fridgeRoute.js')

const app = express();
app.use(morgan('dev'));
app.use(express.json());
app.use('/api', fridgeRoutes);



module.exports = {app, mongoose};