const { body } = require('express-validator');

const validationRules = () => {
    return [
        body('*.Title')
            .notEmpty()
            .withMessage('Title is required.'),

        body('*.Amount')
            .isFloat({ gt: 0 })
            .withMessage('Amount must be greater than 0.'),
        
        body('*.DueDate')
            .notEmpty()
            .withMessage('DueDate is required.')
    ];
};

module.exports = {
    validationRules,
};
