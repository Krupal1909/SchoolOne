/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('CourseTimetableSubtopicMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    CourseTimetableId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'CourseTimetable',
        key: 'Id'
      }
    },
    CourseSubtopicId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'CourseSubtopic',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'CourseTimetableSubtopicMapping',
    schema: 'dbo',
    timestamps: false
    });
};
