/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('InventoryPO', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    RequestId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'InventoryItemRequest',
        key: 'Id'
      }
    },
    PONumber: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    StoreId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'InventoryStore',
        key: 'Id'
      }
    },
    SupplierTypeId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'InventorySupplierType',
        key: 'Id'
      }
    },
    SupplierId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'InventorySupplier',
        key: 'Id'
      }
    },
    Date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    Reference: {
      type: DataTypes.STRING,
      allowNull: true
    },
    IsGRNGenerated: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    Status: {
      type: DataTypes.STRING(100),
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
    tableName: 'InventoryPO',
    schema: 'dbo',
    timestamps: false
    });
};
