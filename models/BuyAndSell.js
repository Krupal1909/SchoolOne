/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('BuyAndSell', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    Attachment1: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Attachment2: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Attachment3: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Attachment4: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Title: {
      type: DataTypes.STRING(300),
      allowNull: false
    },
    City: {
      type: DataTypes.STRING(300),
      allowNull: false
    },
    Description: {
      type: DataTypes.STRING,
      allowNull: true
    },
    ExpectedPrice: {
      type: DataTypes.DECIMAL,
      allowNull: false
    },
    BuyAndSellCategoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'BuyAndSellCategory',
        key: 'Id'
      }
    },
    BuyAndSellSubCategoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'BuyAndSellSubCategory',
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
    AcademicYearId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'AcademicYear',
        key: 'Id'
      }
    },
    PurchaseYear: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Condition: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    UserId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'User',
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
    IsDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    Brand: {
      type: DataTypes.STRING(300),
      allowNull: true
    },
    Features: {
      type: DataTypes.STRING(300),
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'BuyAndSell',
    schema: 'dbo',
    timestamps: false
    });
};
