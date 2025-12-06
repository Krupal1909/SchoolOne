let Validator = require('validatorjs');

Validator.register(
    'greaterThan',
    function (value, requirement, attribute) {
        return value < this.validator.input[requirement] ? false : true;
    },
    'The :attribute must be greater than :greaterThan.'
);

Validator.register(
    'lessThan',
    function (value, requirement, attribute) {
        // requirement parameter defaults to null
        return value > this.validator.input[requirement] ? false : true;
    },
    'The :attribute must be less than :greaterThan.'
);

Validator.register(
    'isArray',
    function (value) {
        // requirement parameter defaults to null
        return Array.isArray(value);
    },
    'The :attribute must be a array.'
);

Validator.register(
    'isObject',
    function (value) {
        return typeof value === 'object';
    },
    'The :attribute must be a object.'
);

Validator.register(
    'max_size',
    function (value, requirement, attribute) {
        return value.toString().length <= requirement;
    },
    'The :attribute may not be greater than :max_size characters.'
);

const validator = async (body, ruleModel, customErrors = {}) => {
    const validation = new Validator(body, ruleModel, customErrors);
    let isValidate = true;
    var validationError = {};
    if (validation.fails()) {
        isValidate = false;
        validationError = validation.errors.errors[Object.keys(validation.errors.errors)[0]][0]; //Object.keys(obj);
    }
    return { isValidate, validationError };
};

module.exports = validator;
