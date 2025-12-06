/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('Setting', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    EntityName: {
      type: DataTypes.STRING(500),
      allowNull: false
    },
    EntityValue: {
      type: DataTypes.STRING,
      allowNull: false
    },
    BranchId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Branch',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'Setting',
    schema: 'dbo',
    timestamps: false
    });
};
