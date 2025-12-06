/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('CrmLeadApplicationForm', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    CrmLeadId: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    CrmApplicationFormId: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    FormDataJson: {
      type: DataTypes.STRING,
      allowNull: true
    },
    IsSubmitted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    IsPaid: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    IsEnrolled: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    OrderId: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    PaymentId: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    PaymentStatus: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    PaymentSignature: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    Receipt: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    Amount: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    DiscountName: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    DiscountAmount: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    AmountPaid: {
      type: DataTypes.INTEGER,
      allowNull: true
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
    tableName: 'CrmLeadApplicationForm',
    schema: 'dbo',
    timestamps: false
    });
};
