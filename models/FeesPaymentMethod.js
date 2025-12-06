/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('FeesPaymentMethod', {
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
    AmountPaid: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    PaymentMethod: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    BankName: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    ChequeNo: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    ChequeDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    TransactionDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    TransactionNo: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    TransactionType: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    FeesReceiptId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'FeesReceipt',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'FeesPaymentMethod',
    schema: 'dbo',
    timestamps: false
    });
};
