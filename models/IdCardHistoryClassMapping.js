/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('IdCardHistoryClassMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    ClassId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Class',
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
    tableName: 'IdCardHistoryClassMapping',
    schema: 'dbo',
    timestamps: false
    });
};
