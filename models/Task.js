/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('Task', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    TaskTypeId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'TaskType',
        key: 'Id'
      }
    },
    AssigneeUserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    TaskUniqueId: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    Title: {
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
    Remarks: {
      type: DataTypes.STRING(500),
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
    Priority: {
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
    }
  }, {
    sequelize,
    tableName: 'Task',
    schema: 'dbo',
    timestamps: false
    });
};
