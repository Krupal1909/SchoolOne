/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('RoleModuleMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    RoleId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    ModuleId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Module',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'RoleModuleMapping',
    schema: 'dbo',
    timestamps: false
    });
};
