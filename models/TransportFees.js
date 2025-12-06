/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('TransportFees', {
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
    BranchId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Branch',
        key: 'Id'
      }
    },
    BusId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Buses',
        key: 'Id'
      }
    },
    StopId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'BusStops',
        key: 'Id'
      }
    },
    TotalAmount: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Discount: {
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
    DueDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    Status: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Remark: {
      type: DataTypes.STRING(500),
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
    tableName: 'TransportFees',
    schema: 'dbo',
    timestamps: false
    });
};
