/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ClassRoomTimingSetAllocation', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    ClassRoomId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ClassRoom',
        key: 'Id'
      }
    },
    TimingSetId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'TimingSet',
        key: 'Id'
      }
    },
    WeekDay: {
      type: DataTypes.INTEGER,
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
    }
  }, {
    sequelize,
    tableName: 'ClassRoomTimingSetAllocation',
    schema: 'dbo',
    timestamps: false
    });
};
