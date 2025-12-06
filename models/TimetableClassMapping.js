/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('TimetableClassMapping', {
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
    ClassId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Class',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'TimetableClassMapping',
    schema: 'dbo',
    timestamps: false
    });
};
