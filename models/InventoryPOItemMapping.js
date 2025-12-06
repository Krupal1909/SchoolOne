/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('InventoryPOItemMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    POId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'InventoryPO',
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
    UnitPrice: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    Quantity: {
      type: DataTypes.BIGINT,
      allowNull: false
    },
    Discount: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    Tax: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    Total: {
      type: DataTypes.FLOAT,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'InventoryPOItemMapping',
    schema: 'dbo',
    timestamps: false
    });
};
