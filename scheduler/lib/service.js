const HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const enums = require('../../enum');
const common = require('../../utilities/common-function');
const { Sequelize } = require('sequelize');
const { WORKFLOW_STATUS_APPROVED, WORKFLOW_ENTITY_LEAVE } = require('../../constant');
const moment = require('moment');

const schoolMealEvent = async (event) => {
    // const transaction = await db.sequelize.transaction();
    try {
        let dbAcademicYear = await db.AcademicYear.findOne({
            where: {
                Id: event.data.id,
                BranchId: event.data.BranchId,
                IsDeleted: false,
            },
            // transaction,
            raw: true,
        });

        // If Academic Year does not exist mark the event as complete.
        if (!dbAcademicYear) {
            return {
                status: HttpStatusCode.OK,
            };
        }

        await CalculateMealCount(event.data, dbAcademicYear);

        return {
            status: HttpStatusCode.OK,
        };
    } catch (err) {
        return {
            status: HttpStatusCode.INTERNAL_SERVER_ERROR,
            message: err?.message,
        };
    }
};

async function CalculateMealCount(data) {
    const currentDate = moment(new Date()).format('YYYY-MM-DD');

    let leaveStatus = await common.getWorkFlowStatusByEntityName(WORKFLOW_ENTITY_LEAVE);
    const ApprovedWorkFlowStatusId = leaveStatus.find((e) => e.dataValues.Status == WORKFLOW_STATUS_APPROVED).StatusId;

    const dbClasses = await db.Class.findAll({
        where: {
            IsDeleted: false,
            BranchId: data.BranchId,
        },
        raw: true,
    });
    if (!dbClasses || dbClasses.length === 0) {
        return false;
    }

    const dbLocations = await db.Location.findAll({
        where: {
            IsDeleted: false,
            BranchId: data.BranchId,
        },
        raw: true,
    });
    if (!dbLocations || dbLocations.length === 0) {
        return false;
    }

    const dbStudentLeaves = await db.Leave.findAll({
        attributes: ['Id', 'SeekerUserId'],
        where: {
            BranchId: data.BranchId,
            AcademicYearId: data.id,
            IsDeleted: false,
            WorkFlowStatusId: ApprovedWorkFlowStatusId,
            StartDate: {
                $lte: currentDate,
            },
            EndDate: {
                $gte: currentDate,
            },
        },
        include: [
            {
                model: db.User,
                as: 'SeekerUserIdData',
                attributes: [],
                where: {
                    UserRoleId: enums.UserRole.Student.value,
                    IsDeleted: false,
                },
            },
        ],
    });

    const dbStudentCounts = await db.StudentAcademicYearMapping.findAll({
        attributes: [
            [db.sequelize.literal('GETDATE()'), 'Date'],
            'LocationId',
            'ClassId',
            'AcademicYearId',
            [Sequelize.col('Student.BranchId'), 'BranchId'],
            [Sequelize.fn('COUNT', Sequelize.col('StudentAcademicYearMapping.Id')), 'Count'],
        ],
        where: {
            IsActive: true,
            IsDeleted: false,
            AcademicYearId: data.id,
            ClassId: { $ne: null },
            LocationId: { $ne: null },
        },
        include: [
            {
                model: db.Student,
                as: 'Student',
                attributes: [],
                where: {
                    IsInActive: false,
                    IsDeleted: false,
                    BranchId: data.BranchId,
                    UserId: {
                        $notIn: dbStudentLeaves.map((i) => i.SeekerUserId),
                    },
                },
            },
        ],
        group: ['AcademicYearId', 'LocationId', 'ClassId', 'Student.BranchId'],
        raw: true,
    });

    const DataToCrate = [];
    dbClasses.forEach((cls) => {
        dbLocations.forEach((loc) => {
            var headCount = dbStudentCounts.find((i) => i.LocationId === loc.Id && i.ClassId === cls.Id);
            DataToCrate.push({
                LocationId: loc.Id,
                ClassId: cls.Id,
                Date: currentDate,
                AcademicYearId: data.id,
                BranchId: data.BranchId,
                Count: headCount ? headCount?.Count : 0,
            });
        });
    });

    if (DataToCrate && DataToCrate.length > 0) await db.SchoolMealCount.bulkCreate(DataToCrate);
}

module.exports = {
    schoolMealEvent,
};
