/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('FacultyClassMapping', {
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
    ClassId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Class',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'FacultyClassMapping',
    schema: 'dbo',
    timestamps: false
    });
};
