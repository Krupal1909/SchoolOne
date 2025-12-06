var otherAddressCrud = require('../controller/other-address/other-address-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    // Opinion Poll
    app.post('/manageOtherAddress', validateUser, otherAddressCrud.ManageOtherAddress);
    app.post('/getAllOtherAddress', validateUser, otherAddressCrud.GetAllOtherAddress);
    app.get('/getOtherAddressById/:id', validateUser, otherAddressCrud.GetOtherAddressById);
    app.get('/getAllOtherAddressForGeoTag', validateUser, otherAddressCrud.GetAllOtherAddressForGeoTag);
};
