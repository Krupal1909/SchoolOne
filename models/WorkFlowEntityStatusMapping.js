/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('WorkFlowEntityStatusMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    EntityId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'WorkFlowEntity',
        key: 'Id'
      }
    },
    StatusId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'WorkFlowStatus',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'WorkFlowEntityStatusMapping',
    schema: 'dbo',
    timestamps: false
    });
};
