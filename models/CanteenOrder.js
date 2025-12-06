/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('CanteenOrder', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    MenuId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'CanteenMenu',
        key: 'Id'
      }
    },
    UserId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    Amount: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    Status: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    StudentAcademicYearMappingId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'StudentAcademicYearMapping',
        key: 'Id'
      }
    },
    BranchId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Branch',
        key: 'Id'
      }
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
    RazorPayPaymentId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'RazorPayPayment',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'CanteenOrder',
    schema: 'dbo',
    timestamps: false
    });
};
