/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('Activity', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    ActivityTypeId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ActivityType',
        key: 'Id'
      }
    },
    Category: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Topic: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    Description: {
      type: DataTypes.STRING,
      allowNull: true
    },
    AttachmentJson: {
      type: DataTypes.STRING,
      allowNull: true
    },
    StartDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    EndDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    StartTime: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    EndTime: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    Location: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    SeatsAvailable: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    SpeakerName: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    IsVolunteerRequired: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    NoOfVolunteer: {
      type: DataTypes.INTEGER,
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
    IsForAllUser: {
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
    UserIdsJSON: {
      type: DataTypes.STRING,
      allowNull: true
    },
    UserRoleIdsJSON: {
      type: DataTypes.STRING,
      allowNull: true
    },
    ClassIdsJSON: {
      type: DataTypes.STRING,
      allowNull: true
    },
    SectionIdsJSON: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Status: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    Title: {
      type: DataTypes.STRING,
      allowNull: true
    },
    DocumentJson2: {
      type: DataTypes.STRING,
      allowNull: true
    },
    IsCompleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  }, {
    sequelize,
    tableName: 'Activity',
    schema: 'dbo',
    timestamps: false
    });
};
