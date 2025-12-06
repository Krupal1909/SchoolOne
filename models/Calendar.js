/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('Calendar', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    Title: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    Description: {
      type: DataTypes.STRING,
      allowNull: true
    },
    StartDate: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    StartTime: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    EndDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    EndTime: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    IsAllDay: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false
    },
    Category: {
      type: DataTypes.STRING(255),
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
    CalendarCategoryId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'CalendarCategory',
        key: 'Id'
      }
    },
    UserId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'User',
        key: 'Id'
      }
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
    }
  }, {
    sequelize,
    tableName: 'Calendar',
    schema: 'dbo',
    timestamps: false
    });
};
