/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('InventoryRequestItemMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    RequestId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'InventoryItemRequest',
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
    RequiredQuantity: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    PendingQuantity: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    AvailableQuantity: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    IssuedQuantity: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    IssuedType: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    UnitPrice: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    BatchNo: {
      type: DataTypes.STRING(250),
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'InventoryRequestItemMapping',
    schema: 'dbo',
    timestamps: false
    });
};
