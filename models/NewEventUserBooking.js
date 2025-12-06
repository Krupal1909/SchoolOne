/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('NewEventUserBooking', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    UserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    AdultCount: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    ChildCount: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    GuestCount: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Notes: {
      type: DataTypes.STRING,
      allowNull: true
    },
    NewEventDaysId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'NewEventDays',
        key: 'Id'
      }
    },
    AmountPayable: {
      type: DataTypes.DECIMAL,
      allowNull: true
    },
    AmountPayableWithFees: {
      type: DataTypes.DECIMAL,
      allowNull: true
    },
    BookingStatus: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    RazorPayPaymentId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'RazorPayPayment',
        key: 'Id'
      }
    },
    PaymentType: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    ReferenceNumber: {
      type: DataTypes.STRING,
      allowNull: true
    },
    BankName: {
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
    NewEventId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'NewEvent',
        key: 'Id'
      }
    },
    BaseAmount: {
      type: DataTypes.DECIMAL,
      allowNull: true
    },
    Remark: {
      type: DataTypes.STRING,
      allowNull: true
    },
    RefundAmount: {
      type: DataTypes.DECIMAL,
      allowNull: true
    },
    RefundModeId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'RefundMode',
        key: 'Id'
      }
    },
    IsRefundable: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  }, {
    sequelize,
    tableName: 'NewEventUserBooking',
    schema: 'dbo',
    timestamps: false
    });
};
