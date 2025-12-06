/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('TransporterSetting', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    CompanyName: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    CompanyAddress: {
      type: DataTypes.STRING,
      allowNull: true
    },
    CompanyEmail: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    CompanyContact: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    CompanyRegistration: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    BranchId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Branch',
        key: 'Id'
      }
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
    }
  }, {
    sequelize,
    tableName: 'TransporterSetting',
    schema: 'dbo',
    timestamps: false
    });
};
