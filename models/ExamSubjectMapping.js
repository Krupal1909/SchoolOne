/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ExamSubjectMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    ExamId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Exam',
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
    TotalMarks: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    PassingMarks: {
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
    tableName: 'ExamSubjectMapping',
    schema: 'dbo',
    timestamps: false
    });
};
