/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('MonthlyStudyReportStudentMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    MonthlyStudyReportId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'MonthlyStudyReport',
        key: 'Id'
      }
    },
    StudentAcademicYearMappingId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'StudentAcademicYearMapping',
        key: 'Id'
      }
    },
    Academic: {
      type: DataTypes.STRING,
      allowNull: true
    },
    AcademicScore: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Attitude: {
      type: DataTypes.STRING,
      allowNull: true
    },
    AttitudeScore: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Skill: {
      type: DataTypes.STRING,
      allowNull: true
    },
    SkillScore: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Feedback: {
      type: DataTypes.STRING,
      allowNull: true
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
    }
  }, {
    sequelize,
    tableName: 'MonthlyStudyReportStudentMapping',
    schema: 'dbo',
    timestamps: false
    });
};
