/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('RazorPayCredentials', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    InstituteId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Institute',
        key: 'Id'
      }
    },
    APIKey: {
      type: DataTypes.STRING,
      allowNull: false
    },
    APISecret: {
      type: DataTypes.STRING,
      allowNull: false
    },
    WebhookSecret: {
      type: DataTypes.STRING,
      allowNull: false
    },
    MerchantId: {
      type: DataTypes.STRING,
      allowNull: false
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
    IsDefault: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    RazorPayCredentialType: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    MerchantName: {
      type: DataTypes.STRING(100),
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'RazorPayCredentials',
    schema: 'dbo',
    timestamps: false
    });
};
