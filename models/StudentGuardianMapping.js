/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('StudentGuardianMapping', {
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
    GuardianDetailId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'GuardianDetail',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'StudentGuardianMapping',
    schema: 'dbo',
    timestamps: false
    });
};
