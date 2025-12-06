const bookController = require('../controller/book/book-controller');
const bookPublicationController = require('../controller/book/book-publication-controller');
const bookAuthorController = require('../controller/book/book-author-controller');
const bookCategoryController = require('../controller/book/book-category-controller');
const bookTransactionController = require('../controller/book/book-transaction-controller');
const bookReviewController = require('../controller/book/book-review-controller');
const bookIssueController = require('../controller/book/book-issue-controller');

const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    // Book
    app.post('/manageBook', validateUser, authPermission([modules.library_books_add, modules.library_books_edit, modules.library_books_delete]), bookController.ManageBook);
    app.post('/getAllBook', validateUser, authPermission([modules.library_books_view]), bookController.GetAllBook);
    app.get('/getAllBookName', validateUser, bookController.GetAllBookName);
    app.get('/getBookById/:id', validateUser, authPermission([modules.library_books_view]), bookController.GetBookById);
    app.post('/bulkDeleteBook', validateUser, authPermission([modules.library_books_delete]), bookController.BulkDeleteBook);

    // Book Publication
    app.post('/manageBookPublication', validateUser, authPermission([modules.library_book_publications_add, modules.library_book_publications_edit, modules.library_book_publications_delete]), bookPublicationController.ManageBookPublication);
    app.get('/getAllBookPublication', validateUser, authPermission([modules.library_book_publications_view]), bookPublicationController.GetAllBookPublication);
    app.get('/getBookPublicationById/:id', validateUser, authPermission([modules.library_book_publications_view]), bookPublicationController.GetBookPublicationById);
    app.post('/bulkDeleteBookPublication', validateUser, authPermission([modules.library_book_publications_delete]), bookPublicationController.BulkDeleteBookPublication);

    // Book Author
    app.post('/manageBookAuthor', validateUser, authPermission([modules.library_book_authors_add, modules.library_book_authors_edit, modules.library_book_authors_delete]), bookAuthorController.ManageBookAuthor);
    app.get('/getAllBookAuthor', validateUser, authPermission([modules.library_book_authors_view]), bookAuthorController.GetAllBookAuthor);
    app.get('/getBookAuthorById/:id', validateUser, authPermission([modules.library_book_authors_view]), bookAuthorController.GetBookAuthorById);
    app.post('/bulkDeleteBookAuthor', validateUser, authPermission([modules.library_book_authors_delete]), bookAuthorController.BulkDeleteBookAuthor);

    // Book Category
    app.post('/manageBookCategory', validateUser, authPermission([modules.library_book_category_add, modules.library_book_category_edit, modules.library_book_category_delete]), bookCategoryController.ManageBookCategory);
    app.get('/getAllBookCategory', validateUser, authPermission([modules.library_book_category_view]), bookCategoryController.GetAllBookCategory);
    app.get('/getBookCategoryById/:id', validateUser, authPermission([modules.library_book_category_view]), bookCategoryController.GetBookCategoryById);
    app.post('/bulkDeleteBookCategory', validateUser, authPermission([modules.library_book_category_delete]), bookCategoryController.BulkDeleteBookCategory);

    // Book Transaction
    app.post('/manageBookTransaction', validateUser, bookTransactionController.ManageBookTransaction);
    app.post('/getAllBookTransaction', validateUser, bookTransactionController.GetAllBookTransaction);
    app.get('/getAllBookTransactionByUser/:userId', validateUser, bookTransactionController.GetAllBookTransactionByUser);
    app.get('/getBookTransactionById/:id', validateUser, bookTransactionController.GetBookTransactionById);
    app.post('/bulkDeleteBookTransaction', validateUser, bookTransactionController.BulkDeleteBookTransaction);

    // Book Review
    app.post('/manageBookReview', validateUser, bookReviewController.ManageBookReview);
    app.post('/getAllBookReview', validateUser, bookReviewController.GetAllBookReview);
    app.get('/getAllBookReviewByUser/:userId', validateUser, bookReviewController.GetAllBookReviewByUser);
    app.get('/getBookReviewById/:id', validateUser, bookReviewController.GetBookReviewById);
    app.post('/bulkDeleteBookReview', validateUser, bookReviewController.BulkDeleteBookReview);

    // Book Issue
    app.post('/manageBookIssue', validateUser, authPermission([modules.library_book_issue_add, modules.library_book_issue_edit]), bookIssueController.ManageBookIssue);
    app.get('/getAllBookIssue', validateUser, authPermission([modules.library_book_issue_view]), bookIssueController.GetAllBookIssue);
    app.get('/manageBookIssue/:id', validateUser, authPermission([modules.library_book_issue_add, modules.library_book_issue_edit, modules.library_book_issue_view]), bookIssueController.GetBookIssueById);
    app.post('/bookReturn', validateUser, authPermission([modules.library_book_issue_return_book]), bookIssueController.BookReturn);
};
