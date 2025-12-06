/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ResultHistorySecondaryExamMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    ResultHistoryId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ResultHistory',
        key: 'Id'
      }
    },
    SecondaryExamId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Exam',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'ResultHistorySecondaryExamMapping',
    schema: 'dbo',
    timestamps: false
    });
};
