/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('FeesStudentMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    FeesId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Fees',
        key: 'Id'
      }
    },
    FeesStructureId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'FeesStructure',
        key: 'Id'
      }
    },
    StudentAcademicYearMappingId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'StudentAcademicYearMapping',
        key: 'Id'
      }
    },
    IsPartPayment: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    TotalParts: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    PartNo: {
      type: DataTypes.INTEGER,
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
    Status: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    DueDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    Note: {
      type: DataTypes.STRING(500),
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
    InvoiceDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    CollectionDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    FeesType: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    LateFeesCharge: {
      type: DataTypes.DECIMAL,
      allowNull: false,
      defaultValue: 0
    },
    Title: {
      type: DataTypes.STRING,
      allowNull: true
    },
    AdditionalDiscountAmount: {
      type: DataTypes.DECIMAL,
      allowNull: true
    },
    Remarks: {
      type: DataTypes.STRING,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'FeesStudentMapping',
    schema: 'dbo',
    timestamps: false
    });
};
