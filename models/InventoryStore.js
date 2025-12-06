/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('InventoryStore', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    Name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    Code: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    StoreTypeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'InventoryStoreType',
        key: 'Id'
      }
    },
    StoreCategoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'InventoryStoreCategory',
        key: 'Id'
      }
    },
    InvoicePrefix: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    BranchId: {
      type: DataTypes.INTEGER,
      allowNull: false,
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
    CreatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    },
    CreatedBy: {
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
    UpdatedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'InventoryStore',
    schema: 'dbo',
    timestamps: false
    });
};
