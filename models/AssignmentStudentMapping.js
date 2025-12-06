/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('AssignmentStudentMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    AssignmentId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Assignment',
        key: 'Id'
      }
    },
    StudentAcademicYearMappingId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'StudentAcademicYearMapping',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'AssignmentStudentMapping',
    schema: 'dbo',
    timestamps: false
    });
};
