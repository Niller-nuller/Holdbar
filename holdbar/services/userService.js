const User = require('../models/User');
const mongoose = require('mongoose');
const path = require('path');
const bcrypt = require('bcryptjs');

const createUser = async (email, password) => {
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ email, password: hashedPassword });
        await newUser.save();
        return newUser;
    } catch (error) {
        throw error;
    }
}
module.exports = {
    createUser
};