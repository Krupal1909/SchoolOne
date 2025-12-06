/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('MonthlyHealthReportBoardMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    MonthlyHealthReportId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'MonthlyHealthReport',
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
    tableName: 'MonthlyHealthReportBoardMapping',
    schema: 'dbo',
    timestamps: false
    });
};
