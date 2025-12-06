/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ResultConfig', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    Title: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    FinalExamTypeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'ExamType',
        key: 'Id'
      }
    },
    IsSecondaryConsidered: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false
    },
    SecondaryExamTypeId: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    FinalExamIds: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    SecondaryExamIds: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    SecondaryExamPreference: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    BranchId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Branch',
        key: 'Id'
      }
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
    UpdatedBy: {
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
    },
    UpdatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    },
    MonthAndYear: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    AcademicYear: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    SecondaryExamPercentage: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    GradeSetId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'GradeSet',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'ResultConfig',
    schema: 'dbo',
    timestamps: false
    });
};
