/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ResultConfiguration', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    Title: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    FinalExamTypeId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Exam',
        key: 'Id'
      }
    },
    ExamMonth: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    ExamYear: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    GradeSetId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'GradeSet',
        key: 'Id'
      }
    },
    IsSecondaryConsidered: {
      type: DataTypes.BOOLEAN,
      allowNull: true
    },
    SecondaryExamPreference: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    SecondaryExamPercentage: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    AcademicYearId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'AcademicYear',
        key: 'Id'
      }
    },
    BranchId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Branch',
        key: 'Id'
      }
    },
    IsDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: true
    },
    CreatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    },
    CreatedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    UpdatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    },
    UpdatedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'ResultConfiguration',
    schema: 'dbo',
    timestamps: false
    });
};
