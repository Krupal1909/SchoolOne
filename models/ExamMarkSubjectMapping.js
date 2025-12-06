/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ExamMarkSubjectMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    ExamSubjectMappingId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ExamSubjectMapping',
        key: 'Id'
      }
    },
    ExamMarkId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ExamMark',
        key: 'Id'
      }
    },
    SubjectId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Subject',
        key: 'Id'
      }
    },
    AchievedMarks: {
      type: DataTypes.DECIMAL,
      allowNull: true
    },
    Grade: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'ExamMarkSubjectMapping',
    schema: 'dbo',
    timestamps: false
    });
};
