/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ExamMark', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    ExamId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Exam',
        key: 'Id'
      }
    },
    StudentYearMappingId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'StudentAcademicYearMapping',
        key: 'Id'
      }
    },
    AchievedMarks: {
      type: DataTypes.DECIMAL,
      allowNull: true
    },
    IsRevealed: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    Grade: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    WorkFlowStatusId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'WorkFlowStatus',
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
    AttachmentJson: {
      type: DataTypes.STRING,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'ExamMark',
    schema: 'dbo',
    timestamps: false
    });
};
