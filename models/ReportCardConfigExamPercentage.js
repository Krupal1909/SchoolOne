/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ReportCardConfigExamPercentage', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    ReportCardConfigId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ReportCardConfig',
        key: 'Id'
      }
    },
    ReportCardConfigExamTypeIds: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    CalculationType: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Percentage: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'ReportCardConfigExamPercentage',
    schema: 'dbo',
    timestamps: false
    });
};
