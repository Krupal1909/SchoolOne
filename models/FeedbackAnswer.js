/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('FeedbackAnswer', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    FeedbackQuestionId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'FeedbackQuestion',
        key: 'Id'
      }
    },
    FeedbackQuestionOptionId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'FeedbackQuestionOption',
        key: 'Id'
      }
    },
    UserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    Answer: {
      type: DataTypes.STRING,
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
    UserFeedbackId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'UserFeedback',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'FeedbackAnswer',
    schema: 'dbo',
    timestamps: false
    });
};
