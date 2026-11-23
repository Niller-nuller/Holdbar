const User = require('../models/User');
const bcrypt = require('bcryptjs');


function createError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

async function createUser (email, password) {
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ email, password: hashedPassword });
        await newUser.save();
        return newUser;
    } catch (error) {
        throw createError(500, 'Error creating user');
    }
}
module.exports = {
    createUser
};