/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('AdminLocationMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    AdminId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Admin',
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
    tableName: 'AdminLocationMapping',
    schema: 'dbo',
    timestamps: false
    });
};
