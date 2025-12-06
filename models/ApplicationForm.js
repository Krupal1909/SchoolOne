/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ApplicationForm', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    Title: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    FormUrl: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    IsPaid: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    Amount: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    CrmBranchId: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    IsDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  }, {
    sequelize,
    tableName: 'ApplicationForm',
    schema: 'dbo',
    timestamps: false
    });
};
