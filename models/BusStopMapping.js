/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('BusStopMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    BusId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Buses',
        key: 'Id'
      }
    },
    BusStopId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'BusStops',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'BusStopMapping',
    schema: 'dbo',
    timestamps: false
    });
};
