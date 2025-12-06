/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('NoticeBoardStudentAcademicYearMapping', {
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
    NoticeBoardId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'NoticeBoard',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'NoticeBoardStudentAcademicYearMapping',
    schema: 'dbo',
    timestamps: false
    });
};
