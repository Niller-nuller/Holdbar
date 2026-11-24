const joi = require('joi');

const schema = joi.object({
    name: joi.string().trim().min(1).required()
});

const validateMealName = (req, res, next) => {
    const {error, value} = schema.validate(req.params);

    if (error) {
        return res.status(400).json({error: error.details[0].message});
    }

    req.params.name = value.name;
    next();
};

module.exports = validateMealName;
