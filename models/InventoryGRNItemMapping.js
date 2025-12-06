/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('InventoryGRNItemMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    GRNId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'InventoryGRN',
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
    Quantity: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    UnitPrice: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    Discount: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    Tax: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    ExpiryDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'InventoryGRNItemMapping',
    schema: 'dbo',
    timestamps: false
    });
};
