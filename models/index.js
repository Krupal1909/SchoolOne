'use strict';

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const Sequelize = require('sequelize');
const Op = Sequelize.Op;
const basename = path.basename(__filename);
const env = process.env.NODE_ENV || 'development';
const config = require(__dirname + '/../config.json');
const db = {};

config.dbConfig.operatorsAliases = {
  $and: Op.and,
  $or: Op.or,
  $eq: Op.eq,
  $in: Op.in,
  $notIn: Op.notIn,
  $ne: Op.ne,
  $gt: Op.gt,
  $gte: Op.gte,
  $lt: Op.lt,
  $lte: Op.lte,
  $like: Op.like,
  iLike: Op.iLike,
  $notLike: Op.notLike,
  $startsWith: Op.startsWith,
  $endsWith: Op.endsWith,
  $substring: Op.substring

};

const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USERNAME, process.env.DB_PASSWORD, {
  host: process.env.DB_HOST,
  dialect: process.env.DB_DIALECT,
  pool: {
      max: parseInt(process.env.POOL_MAX),
      min: parseInt(process.env.POOL_MIN),
      acquire: parseInt(process.env.POOL_ACQUIRE),
      idle: parseInt(process.env.POOL_IDLE),
  },
  ...config.dbConfig
});

//* Sequelize Connection Authentication
sequelize
    .authenticate()
    .then(() => {
        console.log('DB connected!');
    })
    .catch((err) => {
        console.error('DB connection failed!', err.message);
    });

const tableModel = {};
fs
  .readdirSync(__dirname)
  .filter(file => {
    return (file !== 'init-models.js') && (file.indexOf('.') !== 0) && (file !== basename) && (file.slice(-3) === '.js');
  })
  .forEach(file => {
    // const model = sequelize['import'](path.join(__dirname, file));
    const model = require(path.join(__dirname, file))(sequelize, Sequelize.DataTypes);
    db[model.name] = model;
    if (model.name == "DbUpScripts")
      db[model.name].sync({ force: false })
    tableModel[model.name] = model;
  });

Object.keys(db).forEach(modelName => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

Object.getOwnPropertyNames(db).forEach(modelName => {
  const currentModel = db[modelName];
  Object.getOwnPropertyNames(currentModel.rawAttributes).forEach(attributeName => {
    if (
      Object.prototype.hasOwnProperty.call(
        currentModel.rawAttributes[attributeName],
        'references'
      ) &&
      Object.prototype.hasOwnProperty.call(
        currentModel.rawAttributes[attributeName].references,
        'model'
      ) &&
      Object.prototype.hasOwnProperty.call(
        currentModel.rawAttributes[attributeName].references,
        'key'
      )
    ) {
      if (
        !(
          currentModel.rawAttributes[attributeName].references.model &&
          currentModel.rawAttributes[attributeName].references.key
        )
      ) {
        console.log(
          `*SKIPPED* ${modelName} ${attributeName} references a model ${currentModel.rawAttributes[attributeName].references.model} with key ${currentModel.rawAttributes[attributeName].references.key}`
        );
        return;
      }

      // console.log(
      //   `${modelName} ${attributeName} references a model ${currentModel.rawAttributes[attributeName].references.model} with key ${currentModel.rawAttributes[attributeName].references.key}`
      // );
      const referencedTable =
        tableModel[currentModel.rawAttributes[attributeName].references.model];
      const attributeRef = currentModel.rawAttributes[attributeName].references;

      if (attributeRef?.belongsToAlias) {
        currentModel.belongsTo(referencedTable, { foreignKey: attributeName, as: attributeRef.belongsToAlias });
      } 
      else {
        // checking if current table's multiple column refer to same table
        if (!Object.getOwnPropertyNames(currentModel.rawAttributes).find(colName => colName != attributeName && currentModel.rawAttributes[colName].references && currentModel.rawAttributes[colName].references.model == currentModel.rawAttributes[attributeName].references.model)) {
          currentModel.belongsTo(referencedTable, { foreignKey: attributeName });
          // console.log(`${currentModel.tableName} = ${referencedTable.tableName} => ${attributeName}`)
        }
        currentModel.belongsTo(referencedTable, { as: attributeName + "Data", foreignKey: attributeName });      
      }
      if (attributeRef?.hasManyAlias) {
        referencedTable.hasMany(currentModel, { foreignKey: attributeName, as: attributeRef.hasManyAlias });
      } else if (attributeRef?.hasOneAlias) {
        referencedTable.hasOne(currentModel, { foreignKey: attributeName, as: attributeRef.hasOneAlias });
      } else {
        referencedTable.hasMany(currentModel, { foreignKey: attributeName });
      }
    }
  });
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

// db.sequelize.DbUpScripts.sync({force: true}) 

module.exports = db;
