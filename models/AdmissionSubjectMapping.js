/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('AdmissionSubjectMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    AdmissionId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Admission',
        key: 'Id'
      }
    },
    SubjectId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Subject',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'AdmissionSubjectMapping',
    schema: 'dbo',
    timestamps: false
    });
};
