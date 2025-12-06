/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('FeesStructure', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    FeesId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Fees',
        key: 'Id'
      }
    },
    IsPartPayment: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    PartNo: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Amount: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    DueDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    ReceiptOfMonths: {
      type: DataTypes.STRING(255),
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'FeesStructure',
    schema: 'dbo',
    timestamps: false
    });
};
