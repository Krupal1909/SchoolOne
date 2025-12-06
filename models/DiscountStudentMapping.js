/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('DiscountStudentMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    DiscountId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Discount',
        key: 'Id'
      }
    },
    StudentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Student',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'DiscountStudentMapping',
    schema: 'dbo',
    timestamps: false
    });
};
