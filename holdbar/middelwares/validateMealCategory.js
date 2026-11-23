const joi = require('joi');

const schema = joi.object({
    category: joi.string().trim().min(1).required()
});

const validateMealCategory = (req, res, next) => {
    const {error, value} = schema.validate(req.params);

    if (error) {
        return res.status(400).json({error: error.details[0].message});
    }

    req.params.category = value.category;
    next();
};

module.exports = validateMealCategory;
