/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('FeesTransaction', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    FeesStudentMappingId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'FeesStudentMapping',
        key: 'Id'
      }
    },
    FeesReceiptId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'FeesReceipt',
        key: 'Id'
      }
    },
    OrderId: {
      type: DataTypes.STRING,
      allowNull: true
    },
    PaymentId: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Signature: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Currency: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    Amount: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    Fees: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: "Razorpay Payment fees"
    },
    Tax: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    IsCaptured: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    PaymentMethod: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    ErrorCode: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    ErrorDescription: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Status: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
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
    BranchId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Branch',
        key: 'Id'
      }
    },
    RazorPayCredentialsId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'RazorPayCredentials',
        key: 'Id'
      }
    },
    LateFeesCharge: {
      type: DataTypes.DECIMAL,
      allowNull: false,
      defaultValue: 0
    }
  }, {
    sequelize,
    tableName: 'FeesTransaction',
    schema: 'dbo',
    timestamps: false
    });
};
