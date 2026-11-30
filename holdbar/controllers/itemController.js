const itemService = require('../services/itemService');


function handleError(res, error) {
    const status = error.status || 500;
    res.status(status).json({error: error.message});
}



async function createItem(req, res) {
    try {
        const item = await itemService.create(req.body.name, req.body.expirationDate)
        res.status(201).json(item)
    }catch(err) {
        handleError(res, err);

    }

}

async function getAllItems(req, res) {
    try {
        const items = await itemService.AllItems();
        res.status(200).json(items);
    } catch (error) {
        handleError(res, error);
    }
}
module.exports = {
    createItem,
    getAllItems,
}