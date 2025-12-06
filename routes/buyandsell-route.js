var buyandsellController = require('../controller/buyandsell/buyandsell-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    //Buy and Sell Category
    app.post('/manageBuyAndSellCategory', validateUser, buyandsellController.ManageBuyAndSellCategory);
    app.get('/BuyAndSellCategory', validateUser, buyandsellController.GetAllBuyAndSellCategory);
    app.get('/BuyAndSellCategoryName', validateUser, buyandsellController.GetAllBuyAndSellCategoryName);
    app.get('/BuyAndSellCategoryById/:id', validateUser, buyandsellController.GetBuyAndSellCategoryById);

    //Buy and Sell Sub Category
    app.post('/BuyAndSellSubCategory', validateUser, buyandsellController.ManageBuyAndSellSubCategory);
    app.get('/GetAllBuyAndSellSubCategory', validateUser, buyandsellController.GetAllBuyAndSellSubCategory);
    app.get('/BuyAndSellSubCategoryByCategory/:id', validateUser, buyandsellController.GetAllBuyAndSellSubCategoryByCategory);
    app.get('/GetBuyAndSellSubCategoryById/:id', validateUser, buyandsellController.GetBuyAndSellSubCategoryById);

    //Buy and Sell
    app.post('/manageBuyAndSell', validateUser, buyandsellController.ManageBuyAndSell);
    app.get('/getAllBuyAndSell', validateUser, buyandsellController.GetAllBuyAndSell);
    app.get('/getBuyAndSellById/:id', validateUser, buyandsellController.GetBuyAndSellById);
};
