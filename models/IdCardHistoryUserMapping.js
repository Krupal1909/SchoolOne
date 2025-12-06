/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('IdCardHistoryUserMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    UserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    IdCardHistoryId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'IdCardHistory',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'IdCardHistoryUserMapping',
    schema: 'dbo',
    timestamps: false
    });
};
