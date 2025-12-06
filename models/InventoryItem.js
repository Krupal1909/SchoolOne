/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('InventoryItem', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    StoreId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'InventoryStore',
        key: 'Id'
      }
    },
    CategoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'InventoryItemCategory',
        key: 'Id'
      }
    },
    Name: {
      type: DataTypes.STRING(250),
      allowNull: false
    },
    Code: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    Tag: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    Description: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    UnitPrice: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    Tax: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    TotalQuantity: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    AvailableQuantity: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    BatchNo: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    IsSellable: {
      type: DataTypes.BOOLEAN,
      allowNull: true
    },
    ExpiryDate: {
      type: DataTypes.DATE,
      allowNull: true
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
    tableName: 'InventoryItem',
    schema: 'dbo',
    timestamps: false
    });
};
