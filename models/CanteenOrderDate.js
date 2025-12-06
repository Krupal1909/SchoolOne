/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('CanteenOrderDate', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    CanteenOrderId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'CanteenOrder',
        key: 'Id'
      }
    },
    OrderDate: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    Status: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    }
  }, {
    sequelize,
    tableName: 'CanteenOrderDate',
    schema: 'dbo',
    timestamps: false
    });
};
