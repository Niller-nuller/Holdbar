const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');

const app = express();
app.use(morgan('dev'));
app.use(express.json());
app.use('/api', alienRoutes);

module.exports = app;