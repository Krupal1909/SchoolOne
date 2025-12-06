/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('HealthAndMedical', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    IsGeneral: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    IsForAll: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    Remarks: {
      type: DataTypes.STRING,
      allowNull: true
    },
    DocumentJSON: {
      type: DataTypes.STRING,
      allowNull: true
    },
    StudentAcademicYearMappingId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'StudentAcademicYearMapping',
        key: 'Id'
      }
    },
    TreatmentDate: {
      type: DataTypes.DATEONLY,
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
    AcademicYearId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'AcademicYear',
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
    }
  }, {
    sequelize,
    tableName: 'HealthAndMedical',
    schema: 'dbo',
    timestamps: false
    });
};
