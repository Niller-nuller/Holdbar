const User = require('../models/User');
const bcrypt = require('bcryptjs');
const blacklist = require("../models/blacklist");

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
        throw createError(409, 'error email is already in use');
    }
}
async function loginUser (email, password) {
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
        throw createError(401, 'Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        throw createError(401, 'Invalid email or password');
    }
    return user;
}
async function logoutUser (authHeader){
    const cookie = authHeader.split('=')[1];
    const accessToken = cookie.split(';')[0];
    return await blacklist.findOne({ token: accessToken});
}
async function createBlacklist (authHeader) {
    const cookie = authHeader.split('=')[1];
    const accessToken = cookie.split(';')[0];
    const newBlackList = new blacklist({token: accessToken,});
    await newBlackList.save();
}


module.exports = {
    createUser,
    loginUser,
    logoutUser,
    createBlacklist
};