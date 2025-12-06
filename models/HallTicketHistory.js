/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('HallTicketHistory', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    LocationId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Location',
        key: 'Id'
      }
    },
    BoardId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Board',
        key: 'Id'
      }
    },
    ClassId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Class',
        key: 'Id'
      }
    },
    SectionId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Section',
        key: 'Id'
      }
    },
    Status: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    FileUrl: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    FileName: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    Examination: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    ExamCentre: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    ExamCentreNo: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    MonthYear: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    BranchId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Branch',
        key: 'Id'
      }
    },
    AcademicYearId: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    IsDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false
    },
    CreatedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    CreatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'HallTicketHistory',
    schema: 'dbo',
    timestamps: false
    });
};
