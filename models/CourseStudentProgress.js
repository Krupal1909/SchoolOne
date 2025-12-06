/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('CourseStudentProgress', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    CourseSubtopicId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'CourseSubtopic',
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
    },
    CreatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'CourseStudentProgress',
    schema: 'dbo',
    timestamps: false
    });
};
