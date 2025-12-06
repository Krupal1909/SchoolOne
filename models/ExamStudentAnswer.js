/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ExamStudentAnswer', {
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
    QuestionId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'ExamQuestion',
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
    Answer: {
      type: DataTypes.STRING,
      allowNull: true
    },
    IsCorrect: {
      type: DataTypes.BOOLEAN,
      allowNull: true
    },
    AchievedMarks: {
      type: DataTypes.INTEGER,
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
    CreatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    },
    SubjectId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Subject',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'ExamStudentAnswer',
    schema: 'dbo',
    timestamps: false
    });
};
