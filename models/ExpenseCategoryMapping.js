/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ExpenseCategoryMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    ExpenseCategoryId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ExpenseCategory',
        key: 'Id'
      }
    },
    ExpenseId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'DailyExpense',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'ExpenseCategoryMapping',
    schema: 'dbo',
    timestamps: false
    });
};
