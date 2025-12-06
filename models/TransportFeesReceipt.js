/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('TransportFeesReceipt', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    StudentAcademicYearMappingId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'StudentAcademicYearMapping',
        key: 'Id'
      }
    },
    FeesData: {
      type: DataTypes.STRING,
      allowNull: true
    },
    ReceiptDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    TotalAmount: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    DiscountAmount: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    PayableAmount: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    AmountPaid: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Note: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    AcademicYearId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'AcademicYear',
        key: 'Id'
      }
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
    ReceiptNumber: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'TransportFeesReceipt',
    schema: 'dbo',
    timestamps: false
    });
};
