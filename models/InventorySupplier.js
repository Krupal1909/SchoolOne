/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('InventorySupplier', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    SupplierTypeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'InventorySupplierType',
        key: 'Id'
      }
    },
    Name: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    ContactNumber: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    Address: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    TINNo: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    Regin: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    HelpDesk: {
      type: DataTypes.STRING(20),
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
    tableName: 'InventorySupplier',
    schema: 'dbo',
    timestamps: false
    });
};
