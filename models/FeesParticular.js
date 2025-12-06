/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('FeesParticular', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    FeesId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Fees',
        key: 'Id'
      }
    },
    Title: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Amount: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'FeesParticular',
    schema: 'dbo',
    timestamps: false
    });
};
