/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('InventoryGRN', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    GRNNumber: {
      type: DataTypes.STRING(250),
      allowNull: false
    },
    POId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'InventoryPO',
        key: 'Id'
      }
    },
    InvoiceNo: {
      type: DataTypes.STRING(250),
      allowNull: false
    },
    GRNDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    InvoiceDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    OtherCharges: {
      type: DataTypes.FLOAT,
      allowNull: true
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
    }
  }, {
    sequelize,
    tableName: 'InventoryGRN',
    schema: 'dbo',
    timestamps: false
    });
};
