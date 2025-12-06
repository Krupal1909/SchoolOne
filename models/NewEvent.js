/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('NewEvent', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    Title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    Description: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Days: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Attachment: {
      type: DataTypes.STRING,
      allowNull: true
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
    StartDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    EndDate: {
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
    Status: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'NewEvent',
    schema: 'dbo',
    timestamps: false
    });
};
