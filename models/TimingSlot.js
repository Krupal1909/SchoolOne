/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('TimingSlot', {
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
    Name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    StartTime: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    EndTime: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    StartTimeInDecimal: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    EndTimeInDecimal: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    IsBreak: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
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
    tableName: 'TimingSlot',
    schema: 'dbo',
    timestamps: false
    });
};
