/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('CronBoardMapping', {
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
    BoardId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Board',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'CronBoardMapping',
    schema: 'dbo',
    timestamps: false
    });
};
