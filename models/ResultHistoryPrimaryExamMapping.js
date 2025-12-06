/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ResultHistoryPrimaryExamMapping', {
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
    PrimaryExamId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Exam',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'ResultHistoryPrimaryExamMapping',
    schema: 'dbo',
    timestamps: false
    });
};
