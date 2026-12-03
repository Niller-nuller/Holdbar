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
    res.end();
}

async function getMe(req, res) {
return res.status(200).json(req.user);
}

async function logoutUser(req, res) {
    try {
        const token = req.cookies?.SessionID;
        if(!token) {
            return res.status(400).jso({error: 'No session found'});
        }

        const alreadyBlackListed = await userService.logoutUser(token);
        if(alreadyBlackListed) {
            res.clearCookie('SessionID');
            return res.status(400).json({error: 'Session already ended'});
        }

        await userService.createBlacklist(authHeader)
        res.setHeader('Clear-Site-Data', 'cookies')
        res.status(200).json({ status: 'success', message: 'Logged out successfully' });
    } catch (err) {
        res.status(500).json({ status: 'error', message: 'Internal Server Error'});
    }
    res.end();
}

module.exports = {
    createUser,
    loginUser,
    getMe,
    logoutUser
};