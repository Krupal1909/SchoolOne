/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('BankAccount', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    BankAccountTypeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'BankAccountType',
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
    AccountHolderName: {
      type: DataTypes.STRING(300),
      allowNull: false
    },
    AccountNumber: {
      type: DataTypes.BIGINT,
      allowNull: true
    },
    BankName: {
      type: DataTypes.STRING(300),
      allowNull: true
    },
    BranchName: {
      type: DataTypes.STRING(300),
      allowNull: true
    },
    IfscCode: {
      type: DataTypes.STRING(300),
      allowNull: true
    },
    SwiftCode: {
      type: DataTypes.STRING(300),
      allowNull: true
    },
    gstNumber: {
      type: DataTypes.STRING(300),
      allowNull: true
    },
    Attachment: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Remarks: {
      type: DataTypes.STRING,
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
    UserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'BankAccount',
    schema: 'dbo',
    timestamps: false
    });
};
