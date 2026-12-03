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
            sameSite: 'lax'
        };
        const token = user.generateToken();
        res.cookie('SessionID', token, options);
        res.status(200).json({ status: 'success', message: 'Login successful' });
    } catch (error) {
        handleError(res, error);
    }
}

async function getMe(req, res) {
return res.status(200).json(req.user);
}

async function logoutUser(req, res) {
    try {
        const authHeader = req.headers['cookie'];
        if (!authHeader) {
            return res.status(204).json({ error: 'No auth header found.' });
        }
        const checkIfBlackListed = await userService.logoutUser(authHeader);
        if (checkIfBlackListed) {
            return res.status(204).json({ error: 'No auth header found.' });
        }
        await userService.createBlacklist(authHeader);
        res.setHeader('Clear-Site-Data', 'cookies');
        res.status(200).json({ status: 'success', message: 'Logged out successfully' });
    } catch (err) {
        console.error('Logout failed:', err);
        res.status(500).json({ status: 'error', message: 'Internal Server Error' });
    }
}

module.exports = {
    createUser,
    loginUser,
    getMe,
    logoutUser
};