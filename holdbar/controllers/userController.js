const userService = require('../services/userService');

async function createUser(req, res) {
    try {
        const user = await userService.createUser(req.body.email, req.body.password);
        res.status(201).json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}
module.exports = {
    createUser
};