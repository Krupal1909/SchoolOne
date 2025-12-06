/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ExamQuestion', {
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
    QuestionNo: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Question: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Type: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Options: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Answer: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Weightage: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    IsDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false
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
    tableName: 'ExamQuestion',
    schema: 'dbo',
    timestamps: false
    });
};
