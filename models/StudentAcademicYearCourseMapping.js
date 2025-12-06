/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('StudentAcademicYearCourseMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    StudentAcademicYearMappingId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'StudentAcademicYearMapping',
        key: 'Id'
      }
    },
    CourseId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Course',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'StudentAcademicYearCourseMapping',
    schema: 'dbo',
    timestamps: false
    });
};
