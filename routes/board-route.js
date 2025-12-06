const boardController = require('../controller/board/board-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageBoard', validateUser, authPermission([modules.academic_board_add, modules.academic_board_edit, modules.academic_board_delete]), boardController.ManageBoard);
    app.get('/getBoardById/:id', validateUser, authPermission([modules.academic_board_view, modules.academic_board_edit]), boardController.GetBoardById);
    app.get('/getAllBoard', validateUser, boardController.GetAllBoard);
    app.get('/getAllBoardName', validateUser, boardController.GetAllBoardName);
    app.post('/bulkDeleteBoard', validateUser, authPermission([modules.academic_board_delete]), boardController.BulkDeleteBoard);
    app.post('/bulkImportBoard', validateUser, authPermission([modules.academic_board_add]), boardController.BulkImportBoard);
};
