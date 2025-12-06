/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('CronClassMapping', {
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
    ClassId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Class',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'CronClassMapping',
    schema: 'dbo',
    timestamps: false
    });
};
