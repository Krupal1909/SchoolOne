/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('InventoryBillingItemMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    BillingId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'InventoryBillingInvoice',
        key: 'Id'
      }
    },
    ItemId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'InventoryItem',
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
    Quantity: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    UnitPrice: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    Total: {
      type: DataTypes.FLOAT,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'InventoryBillingItemMapping',
    schema: 'dbo',
    timestamps: false
    });
};
