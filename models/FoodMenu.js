/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('FoodMenu', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    BranchId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Branch',
        key: 'Id'
      }
    },
    AcademicYearId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'AcademicYear',
        key: 'Id'
      }
    },
    Name: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Description: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Monday: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Tuesday: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Wednesday: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Thursday: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Friday: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Saturday: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Sunday: {
      type: DataTypes.STRING,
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
    tableName: 'FoodMenu',
    schema: 'dbo',
    timestamps: false
    });
};
