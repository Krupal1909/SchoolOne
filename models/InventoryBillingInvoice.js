/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('InventoryBillingInvoice', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    StoreId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'InventoryStore',
        key: 'Id'
      }
    },
    IssuedTo: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    Name: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    Address: {
      type: DataTypes.STRING,
      allowNull: true
    },
    InvoiceNo: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    Date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    AdditionalChargeJson: {
      type: DataTypes.STRING,
      allowNull: true
    },
    DiscountJson: {
      type: DataTypes.STRING,
      allowNull: true
    },
    SubTotal: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    Tax: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    Total: {
      type: DataTypes.FLOAT,
      allowNull: true,
      defaultValue: 0
    },
    IsPaid: {
      type: DataTypes.BOOLEAN,
      allowNull: false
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
    CreatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    },
    CreatedBy: {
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
    UpdatedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    IssuedToRoleId: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'InventoryBillingInvoice',
    schema: 'dbo',
    timestamps: false
    });
};
