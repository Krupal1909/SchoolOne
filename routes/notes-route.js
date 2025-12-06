var notesCont = require('../controller/notes/notes-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageNotes', validateUser, authPermission([modules.utility_notes_add, modules.utility_notes_edit, modules.utility_notes_delete]), notesCont.ManageNotes);
    app.get('/notesListByUser', validateUser, notesCont.GetAllNotesByUser);
    app.get('/noteById/:id', validateUser, notesCont.GetNoteById);
    app.get('/notesStatusByUser', validateUser, notesCont.GetAllNotesStatusByUser);
    app.get('/notesByUserForAdmin', validateUser, authPermission([modules.utility_notes_shared_with_me]), notesCont.GetAllNotesByUserForAdmin);
};
