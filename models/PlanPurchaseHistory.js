/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('PlanPurchaseHistory', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    PlanId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Plan',
        key: 'Id'
      }
    },
    PlanPriceId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'PlanPrice',
        key: 'Id'
      }
    },
    InstituteId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Institute',
        key: 'Id'
      }
    },
    PurchasedOn: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    ExpireOn: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    Status: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    PaymentMethod: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    PaymentStatus: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    OrderId: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    PaymentId: {
      type: DataTypes.STRING(100),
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
    AmountPaid: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Discount: {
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
      allowNull: true
    },
    CreatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    },
    UpdatedBy: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    UpdatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'PlanPurchaseHistory',
    schema: 'dbo',
    timestamps: false
    });
};
