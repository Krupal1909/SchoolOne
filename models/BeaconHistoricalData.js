/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('BeaconHistoricalData', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    GatewayMacAddress: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    TimeStamp: {
      type: DataTypes.DATE,
      allowNull: true
    },
    Latitude: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Longitude: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    BeaconId: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    BeaconRSSI: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    BeaconBattery: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    CreatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    },
    BranchId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Branch',
        key: 'Id'
      }
    },
    UserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'BeaconHistoricalData',
    schema: 'dbo',
    timestamps: false
    });
};
