/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ReportCardConfigExamType', {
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
    ExamType: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    ExamNo: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    CustomColumnName: {
      type: DataTypes.STRING(50),
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'ReportCardConfigExamType',
    schema: 'dbo',
    timestamps: false
    });
};
