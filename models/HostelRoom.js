/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('HostelRoom', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    Rent: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    RoomNo: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    Capacity: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    IdealFor: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    IsACRoom: {
      type: DataTypes.BOOLEAN,
      allowNull: false
    },
    HostelId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Hostel',
        key: 'Id'
      }
    },
    IsDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false
    },
    CreatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    },
    UpdatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    },
    CreatedBy: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    UpdatedBy: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'HostelRoom',
    schema: 'dbo',
    timestamps: false
    });
};
