/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('Event', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    Title: {
      type: DataTypes.STRING(250),
      allowNull: false
    },
    Description: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Category: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    StartDate: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    StartTime: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    EndDate: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    EndTime: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    Location: {
      type: DataTypes.STRING,
      allowNull: true
    },
    IsForAllUser: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    UserIdsJSON: {
      type: DataTypes.STRING,
      allowNull: false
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
    IsDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false
    },
    BranchId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Branch',
        key: 'Id'
      }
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
    DocumentJson: {
      type: DataTypes.STRING,
      allowNull: true
    },
    DocumentJson2: {
      type: DataTypes.STRING,
      allowNull: true
    },
    IsApproved: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    IsCompleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    PublishDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    Status: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    AcademicYearId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'AcademicYear',
        key: 'Id'
      }
    },
    ClassRoomId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ClassRoom',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'Event',
    schema: 'dbo',
    timestamps: false
    });
};
