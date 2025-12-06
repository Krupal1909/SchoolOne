/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('CronLocationMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    BranchCronConfigId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'BranchCronConfig',
        key: 'Id'
      }
    },
    LocationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Location',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'CronLocationMapping',
    schema: 'dbo',
    timestamps: false
    });
};
