/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ReportCardConfig', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    Title: {
      type: DataTypes.STRING(50),
      allowNull: true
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
    InternalCount: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    IsPracticalOfInternal: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    IsHalfYearly: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    IsPracticalOfHalfYearly: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    IsYearlyExam: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    IsPracticalOfYearly: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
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
      allowNull: false,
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
    },
    UpdatedBy: {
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
    DeclarationDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    ReopenDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    ShowGradeAndMarks: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    ShowAllExam: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    ShowPercentage: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    ShowRank: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    ShowDivision: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    ShowDistinction: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    BackgroundURL: {
      type: DataTypes.STRING,
      allowNull: true
    },
    ShowSystemHeaderFooter: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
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
    tableName: 'ReportCardConfig',
    schema: 'dbo',
    timestamps: false
    });
};
