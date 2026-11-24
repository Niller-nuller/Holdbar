const userService = require('../services/userService');

function handleError(res, error) {
    const status = error.status || 500;
    res.status(status).json({error: error.message});
}

async function createUser(req, res) {
    try {
        const user = await userService.createUser(req.body.email, req.body.password);
        res.status(201).json(user);
    } catch (error) {
        handleError(res, error);
    }
}

async function loginUser(req, res) {
    const { email, password } = req.body;
    try {
        const user = await userService.loginUser(email, password);
        let options = {
            maxAge: 30 * 60 * 1000, // 30 minutes
            httpOnly: true,
            secure: process.env.NODE_ENV === "production", //Fucking ændre mig når vi launcher :)
            sameSite: 'none'
        };
        const token = user.generateToken();
        res.cookie('SessionID', token, options);
        res.status(200).json({ status: 'success', message: 'Login successful' });
    } catch (error) {
        handleError(res, error);
    }
    res.end();
}

async function getMe(req, res) {
return res.status(200).json(req.user);
}

module.exports = {
    createUser,
    loginUser,
    getMe
};