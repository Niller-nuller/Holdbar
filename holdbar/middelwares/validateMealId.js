const joi = require('joi');

const schema = joi.object({
    id: joi.string().trim().pattern(/^[0-9]+$/).required()
});

const validateMealId = (req, res, next) => {
    const {error, value} = schema.validate(req.params);

    if (error) {
        return res.status(400).json({error: "Invalid ID format. ID must not contain letters."});
    }

    req.params.id = value.id;
    next();
};

module.exports = validateMealId;
