const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');
const fridgeRoutes = require('routes/fridgeRoute.js')


const app = express();

app.use(express.json());
app.use(morgan('dev'));


app.use('/api', fridgeRoutes);
app.use((req, res, next) => {
    res.status(404).json({ message: 'Route not found' });
});



module.exports = {app, mongoose};