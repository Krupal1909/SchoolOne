/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('IdCardHistorySectionMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    SectionId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Section',
        key: 'Id'
      }
    },
    IdCardHistoryId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'IdCardHistory',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'IdCardHistorySectionMapping',
    schema: 'dbo',
    timestamps: false
    });
};
