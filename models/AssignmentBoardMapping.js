/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('AssignmentBoardMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    AssignmentId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Assignment',
        key: 'Id'
      }
    },
    BoardId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Board',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'AssignmentBoardMapping',
    schema: 'dbo',
    timestamps: false
    });
};
