/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ReferenceData', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    EntityType: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    EntityValue: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    EntityPreference: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'ReferenceData',
    schema: 'dbo',
    timestamps: false
    });
};
