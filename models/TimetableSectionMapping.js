/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('TimetableSectionMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    TimetableId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Timetable',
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
    tableName: 'TimetableSectionMapping',
    schema: 'dbo',
    timestamps: false
    });
};
