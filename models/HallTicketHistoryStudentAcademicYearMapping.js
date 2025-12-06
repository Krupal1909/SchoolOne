/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('HallTicketHistoryStudentAcademicYearMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    StudentAcademicYearMappingId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'StudentAcademicYearMapping',
        key: 'Id'
      }
    },
    HallTicketHistoryId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'HallTicketHistory',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'HallTicketHistoryStudentAcademicYearMapping',
    schema: 'dbo',
    timestamps: false
    });
};
