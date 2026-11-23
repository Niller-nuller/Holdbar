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
module.exports = {
    createUser
};