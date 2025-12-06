/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('BranchCronLogs', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    BranchCronConfigId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'BranchCronConfig',
        key: 'Id'
      }
    },
    BranchId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Branch',
        key: 'Id'
      }
    },
    IsFailed: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    Date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    CreatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'BranchCronLogs',
    schema: 'dbo',
    timestamps: false
    });
};
