/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('IdCardHistoryLocationMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    LocationId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Location',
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
    tableName: 'IdCardHistoryLocationMapping',
    schema: 'dbo',
    timestamps: false
    });
};
