/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('RazorPayPayment', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    Amount: {
      type: DataTypes.DECIMAL,
      allowNull: true
    },
    Currency: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    OrderId: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    PaymentId: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Signature: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Tax: {
      type: DataTypes.DECIMAL,
      allowNull: true
    },
    PaymentMethod: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Status: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    IsCaptured: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    ErrorCode: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    ErrorDescription: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    OrderType: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    BranchId: {
      type: DataTypes.INTEGER,
      allowNull: true,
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
    },
    MerchantId: {
      type: DataTypes.STRING,
      allowNull: true
    },
    RazorPayCredentialsId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'RazorPayCredentials',
        key: 'Id'
      }
    },
    Fees: {
      type: DataTypes.DECIMAL,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'RazorPayPayment',
    schema: 'dbo',
    timestamps: false
    });
};
