/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('PtmClassSectionMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    PtmId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Ptm',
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
    }
  }, {
    sequelize,
    tableName: 'PtmClassSectionMapping',
    schema: 'dbo',
    timestamps: false
    });
};
