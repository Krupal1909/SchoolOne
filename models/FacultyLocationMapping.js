/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('FacultyLocationMapping', {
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
    LocationId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Location',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'FacultyLocationMapping',
    schema: 'dbo',
    timestamps: false
    });
};
