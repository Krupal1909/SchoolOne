/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('AssignmentSubmission', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    AssignmentId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Assignment',
        key: 'Id'
      }
    },
    StudentAcademicYearMappingId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'StudentAcademicYearMapping',
        key: 'Id'
      }
    },
    Comment: {
      type: DataTypes.STRING,
      allowNull: true
    },
    AttachmentsJson: {
      type: DataTypes.STRING,
      allowNull: false
    },
    SubmittedOn: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    IsOverwritten: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    Score: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    Feedback: {
      type: DataTypes.STRING,
      allowNull: true
    },
    IsNewSubmission: {
      type: DataTypes.BOOLEAN,
      allowNull: true
    },
    IsDraft: {
      type: DataTypes.BOOLEAN,
      allowNull: true
    },
    IsPublish: {
      type: DataTypes.BOOLEAN,
      allowNull: true
    },
    BranchId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Branch',
        key: 'Id'
      }
    },
    WorkFlowStatusId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'WorkFlowStatus',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'AssignmentSubmission',
    schema: 'dbo',
    timestamps: false
    });
};
