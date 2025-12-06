/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ActivityUserRoleMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    ActivityId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Activity',
        key: 'Id'
      }
    },
    UserRole: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    ClassSectionMappingId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ClassSectionMapping',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'ActivityUserRoleMapping',
    schema: 'dbo',
    timestamps: false
    });
};
