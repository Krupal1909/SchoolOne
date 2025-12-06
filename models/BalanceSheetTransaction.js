/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('BalanceSheetTransaction', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    Type: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    BalanceSheetId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'BalanceSheet',
        key: 'Id'
      }
    },
    Title: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Amount: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    FinalAmount: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Date: {
      type: DataTypes.DATEONLY,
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
    Attachment: {
      type: DataTypes.STRING,
      allowNull: true
    },
    IncomeExpenseCategoryId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'IncomeExpenseCategory',
        key: 'Id'
      }
    },
    BillType: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    TaxAmountType: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    GstTypeId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'GstType',
        key: 'Id'
      }
    },
    TaxValueId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'TaxValue',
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
    tableName: 'BalanceSheetTransaction',
    schema: 'dbo',
    timestamps: false
    });
};
