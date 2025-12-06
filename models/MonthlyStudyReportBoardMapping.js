/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('MonthlyStudyReportBoardMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    MonthlyStudyReportId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'MonthlyStudyReport',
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
    tableName: 'MonthlyStudyReportBoardMapping',
    schema: 'dbo',
    timestamps: false
    });
};
