const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');
const fridgeRoutes = require('routes/fridgeRoute.js')



const app = express();
app.use(morgan('dev'));
app.use(express.json());
app.use('/api', fridgeRoutes);

mongoose.connect('mongodb://127.0.0.1:27017/holdbar')
    .then(() => console.log('MongoDB tilsluttet'))
    .catch(err => console.error('MongoDB fejl:', err));


module.exports = app;