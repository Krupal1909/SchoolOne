/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('Complaint', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    ComplaintByUserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    ComplaintToUserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    ComplaintAgainstUserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    ComplaintUniqueId: {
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
    },
    ComplaintCategoryId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ComplaintCategory',
        key: 'Id'
      }
    },
    Status: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    ComplaintByRoleId: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    ComplaintAudio: {
      type: DataTypes.STRING,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'Complaint',
    schema: 'dbo',
    timestamps: false
    });
};
