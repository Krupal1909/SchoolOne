/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('Hostel', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    HostelName: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    ContactNumber: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    Email: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    Address: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    NoOfRooms: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    IdealFor: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Amenities: {
      type: DataTypes.STRING,
      allowNull: true
    },
    BranchId: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    IsDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false
    },
    Latitude: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    Longitude: {
      type: DataTypes.FLOAT,
      allowNull: true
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
    tableName: 'Hostel',
    schema: 'dbo',
    timestamps: false
    });
};
