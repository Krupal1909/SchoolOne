/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ResultHistory', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    ResultConfigId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ResultConfiguration',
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
    AnnouncementDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    Status: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    FileName: {
      type: DataTypes.STRING(250),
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
    tableName: 'ResultHistory',
    schema: 'dbo',
    timestamps: false
    });
};
