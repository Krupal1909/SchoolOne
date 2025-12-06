/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ReportCardConfigExam', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    ReportCardConfigExamTypeId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ReportCardConfigExamType',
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
    ExamId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Exam',
        key: 'Id'
      }
    },
    TotalMarks: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    IsPractical: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    PracticalTotalMarks: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    PracticalExamId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Exam',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'ReportCardConfigExam',
    schema: 'dbo',
    timestamps: false
    });
};
