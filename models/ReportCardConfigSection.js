/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ReportCardConfigSection', {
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
    SectionId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Section',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'ReportCardConfigSection',
    schema: 'dbo',
    timestamps: false
    });
};
