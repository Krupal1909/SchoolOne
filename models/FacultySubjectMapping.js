/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('FacultySubjectMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    FacultyId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Faculty',
        key: 'Id'
      }
    },
    SubjectId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Subject',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'FacultySubjectMapping',
    schema: 'dbo',
    timestamps: false
    });
};
