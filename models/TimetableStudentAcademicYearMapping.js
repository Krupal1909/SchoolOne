/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('TimetableStudentAcademicYearMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    TimetableId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Timetable',
        key: 'Id'
      }
    },
    StudentAcademicYearMappingId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'StudentAcademicYearMapping',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'TimetableStudentAcademicYearMapping',
    schema: 'dbo',
    timestamps: false
    });
};
