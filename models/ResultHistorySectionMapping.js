/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ResultHistorySectionMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    ResultHistoryId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ResultHistory',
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
    tableName: 'ResultHistorySectionMapping',
    schema: 'dbo',
    timestamps: false
    });
};
