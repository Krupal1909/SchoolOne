/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('Fees', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    Title: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    Amount: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    LocationId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Location',
        key: 'Id'
      }
    },
    BoardId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Board',
        key: 'Id'
      }
    },
    ClassId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Class',
        key: 'Id'
      }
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
    IsPartPayment: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    TotalParts: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    ForNewStudent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    FeesType: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    ForRTEStudent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    ForStudent: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    FeesCategoryId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'FeesCategory',
        key: 'Id'
      }
    },
    HasMultiple: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    RTEType: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'Fees',
    schema: 'dbo',
    timestamps: false
    });
};
