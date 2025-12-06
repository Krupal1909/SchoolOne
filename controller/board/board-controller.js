const HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const boardModel = {
    Name: 'required',
};

// create, update and delete - Board
exports.ManageBoard = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, boardModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_Board, ['Name', 'Code']);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });

        // create object from request data
        let objToManage = new Object({
            Name: req.body.Name,
            Code: req.body.Code,
            BranchId: Number(req.token.BranchId),
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            // validate data before delete
            if (objToManage.IsDeleted) {
                let errResponseData = await isAllowToDelete([req.body], res);
                if (errResponseData.length > 0)
                    return res.json({
                        status: HttpStatusCode.MULTI_STATUS,
                        data: errResponseData,
                    });
            }

            await db.Board.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.BOARD_DELETED : constants.BOARD_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            let dbBoard = await db.Board.create(objToManage);
            req.body.BoardId = dbBoard.Id;

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.BOARD_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.Board,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// bulk delete - Board
exports.BulkDeleteBoard = async function (req, res) {
    try {
        // validate data before delete
        let errResponseData = await isAllowToDelete(req.body.DataToDelete, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        // delete board
        await db.Board.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.Board,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            req.body.DataToDelete.map((e) => e.Name).join(', ')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.BOARD_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function isAllowToDelete(dataToDelete, res) {
    try {
        let errResponseData = [];
        // validate student
        let dbStudentConflict = await db.Student.findAll({
            where: {
                BoardId: { $in: dataToDelete.map((e) => e.Id) },
            },
        });
        if (dbStudentConflict.length > 0)
            dbStudentConflict.forEach((student) => {
                errResponseData.push(
                    constants.ERR_STUDENT_ASSOCIATE_BOARD.replace(
                        'NAME',
                        `${student.dataValues.FirstName} ${student.dataValues.LastName}`
                    )
                );
            });

        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

// get all Board for listing
exports.GetAllBoard = async function (req, res) {
    try {
        let responseData = await db.Board.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.Board,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAllBoardNameCode = async function (req) {
    // let tokenData = await common.getTokenData(req);
    let responseData = await db.Board.findAll({
        where: {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
        },
        order: [['Name', 'ASC']],
    });

    return responseData;
};

// get all Board for dropdown
exports.GetAllBoardName = async function (req, res) {
    try {
        let responseData = await exports.GetAllBoardNameCode(req);
        return res.json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get Board by Id for edit
exports.GetBoardById = async function (req, res) {
    try {
        let responseData = await db.Board.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.Board,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.Name,
            false
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Board bulk import
exports.BulkImportBoard = async function (req, res) {
    try {
        // validate data to import
        let errResponseData = await validateData(req, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        // set import data
        let dataToImport = [];
        let currentDate = await common.getDate();
        req.body.DataToImport.forEach((data) => {
            dataToImport.push({
                Name: data.Name,
                Code: data.Code,
                BranchId: Number(req.token.BranchId),
                CreatedBy: req.token.UserId,
                CreatedOn: currentDate,
            });
        });

        // create bulk admin entries
        await db.Board.bulkCreate(dataToImport);

        // update setup assistant data
        if (req.body.IsUpdateSetupAssistant) await common.updateSetupAssistantData(Number(req.token.BranchId), 'Create Board');

        auditLog.addAuditLogs(
            AuditModules.Board,
            enums.AuditAction.BulkCreated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            dataToImport
        );
        res.json({
            status: HttpStatusCode.OK,
            data: constants.BOARD_BULK_IMPORTED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function validateData(req, res) {
    try {
        let dbBoard = await db.Board.findAll({
            where: {
                IsDeleted: false,
                $or: [
                    {
                        Name: {
                            $in: req.body.DataToImport.map((e) => e.Name),
                        },
                    },
                    {
                        Code: {
                            $in: req.body.DataToImport.map((e) => e.Code),
                        },
                    },
                ],
                BranchId: Number(req.token.BranchId),
            },
        });
        dbBoard = JSON.parse(JSON.stringify(dbBoard));

        let errResponseData = [];
        req.body.DataToImport.forEach((data) => {
            let errObj = {};
            errObj.srNo = data.SrNo;
            errObj.error = [];
            if (dbBoard.map((e) => e.Name.toLowerCase().trim()).includes(data.Name.toLowerCase().trim()))
                errObj.error.push(constants.ERR_BOARD_EXIST.replace('NAME', data.Name));
            if (dbBoard.map((e) => e.Code.toLowerCase().trim()).includes(data.Code.toLowerCase().trim()))
                errObj.error.push(constants.ERR_BOARD_CODE_EXIST.replace('CODE', data.Code));
            if (errObj.error.length > 0) errResponseData.push(errObj);
        });
        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}
