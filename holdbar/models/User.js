const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const SECRET_ACCESS_TOKEN = process.env.SECRET_ACCESS_TOKEN


const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true, select: false }
});

userSchema.methods.generateToken = function() {
    let payload = {
        id: this._id,
    };
    return jwt.sign(payload, SECRET_ACCESS_TOKEN, { expiresIn: '20m' });
};

module.exports = mongoose.model('User', userSchema);