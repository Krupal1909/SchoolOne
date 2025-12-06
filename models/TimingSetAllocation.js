/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('TimingSetAllocation', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    TimingSetId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'TimingSet',
        key: 'Id'
      }
    },
    ClassSectionMappingId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ClassSectionMapping',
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
    }
  }, {
    sequelize,
    tableName: 'TimingSetAllocation',
    schema: 'dbo',
    timestamps: false
    });
};
