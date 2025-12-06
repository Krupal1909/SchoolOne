/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('PtmStudentMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    PtmId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Ptm',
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
    tableName: 'PtmStudentMapping',
    schema: 'dbo',
    timestamps: false
    });
};
