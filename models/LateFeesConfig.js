/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('LateFeesConfig', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    ChargeType: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Charge: {
      type: DataTypes.DECIMAL,
      allowNull: true
    },
    IsPerDay: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    IsDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    CreatedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    CreatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    },
    UpdatedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    UpdatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    },
    InstituteId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Institute',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'LateFeesConfig',
    schema: 'dbo',
    timestamps: false
    });
};
