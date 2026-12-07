const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();
const userRoutes = require('./routes/userRoute.js')
const mealRoutes = require('./routes/mealRoute.js')
const itemRoutes = require('./routes/itemRoutes.js')
const favoriteRoutes = require('./routes/favoriteRoutes.js')
const cookieParser = require('cookie-parser');
const verify = require('./middelwares/verify.js')
const pushRoutes = require('./routes/pushRoutes.js')
const errorHandler = require("./middelwares/errorHandler");

const app = express();
app.use(morgan('dev'));
app.use(cookieParser());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/html', (req, res) => res.redirect('/'))

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'html', 'index.html'));
})
app.get('/newUser', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'html', 'opretBruger.html'));
})

app.get('/meals', verify, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'html', 'meals.html'));
});
app.get('/frontPage', verify, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'html', 'frontPage.html'));
})
app.get('/frigde', verify, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'html', 'frigde.html'));
})
app.get('/meal/:id', verify, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'html', 'thisMeal.html'));
})
app.get('/favourites', verify, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'html', 'favourites.html'));
})

app.use('/api/push', pushRoutes);
app.use('/api/meals', mealRoutes);
app.use('/api/users', userRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use(errorHandler);


module.exports = {app, mongoose};