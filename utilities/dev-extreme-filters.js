const { Op } = require('sequelize');
const _ = require('lodash');
const db = require('../models');

// eslint-disable-next-line no-unused-vars
const createdByFullName = db.Sequelize.fn('concat', db.sequelize.col('UserIdData.FirstName'), ' ', db.sequelize.col('UserIdData.LastName'));

// eslint-disable-next-line no-unused-vars
const updatedByFullName = db.Sequelize.fn('concat', db.sequelize.col('UserIdData.FirstName'), ' ', db.sequelize.col('UserIdData.LastName'));

const sequelizeOperators = {
    contains: { key: Op.like, starts: '%', ends: '%' },
    notcontains: { key: Op.notLike, starts: '%', ends: '%' },
    startswith: { key: Op.startsWith, starts: '', ends: '%' },
    endswith: { key: Op.endsWith, starts: '%', ends: '' },
    '=': { key: Op.eq, starts: null, ends: null },
    '<>': { key: Op.ne, starts: null, ends: null },
    '>=': { key: Op.gte, starts: null, ends: null },
    '>': { key: Op.gt, starts: null, ends: null },
    '<=': { key: Op.lte, starts: null, ends: null },
    '<': { key: Op.lt, starts: null, ends: null },
};

// conditional symbols
const groupSymbols = ['and', 'or'];

// grouping array to be used for date fields
const dateGroup = ['year', 'month', 'day'];

// grouping array to be used for summary
const summaryGroup = ['sum', 'min', 'max', 'avg', 'count'];

// check if given field is a fk field
const checkFK = (value) => String(value).includes('.');

// // check if field has Multilevel fk
// const checkMultilevelFK = (value) => String(value).split('.').length - 1 >= 2;

//* Pagination
const pagination = (body) => {
    // Default Skip and Take.
    //? For Sequelize Skip = Offset.
    let skipAndTake = {
        offset: 0,
        limit: null,
    };

    // Take Skip from body.
    if (body?.skip) {
        skipAndTake.offset = Number(body.skip);
    }
    // Take Limit from body.
    if (body?.take) {
        skipAndTake.limit = Number(body.take);
    }

    return skipAndTake;
};

//* get selectors options if available
// eslint-disable-next-line no-unused-vars
const getColOpt = (columnOptions, selector) => {
    let colOpt = columnOptions[selector];
    return colOpt;
};

/**
 *
 * @param {*} item selector object.
 * @param {*} str selector name.
 * @param {*} model model name for which sorting is applied.
 * @returns literal for sorting
 */
const sortWithLiteral = (item, str, model, colOpt = null) => {
    let isFK = checkFK(item.selector);

    let selector = str;

    if (colOpt) {
        selector = colOpt.value;
        return [colOpt.value, item?.desc == true ? 'DESC' : 'ASC'];
    }

    // In case of ambiguity.
    if (!isFK) {
        selector = `[${model}].[${str}]`;
        if (item.groupInterval) selector = `${item.groupInterval}([${model}].[${str}])`;
    } else {
        if (item.groupInterval) selector = `${item.groupInterval}(${str})`;
    }
    if (colOpt) selector = str;

    if (item?.desc == true) {
        return [db.Sequelize.literal(`${selector} DESC`)];
    } else {
        return [db.Sequelize.literal(`${selector} ASC`)];
    }
};

// Convert multilevel FK selector. Example SKU.Quality.Name to [Sku->Quality].[Name]
const formatMultilevelFK = (input) => {
    let fkSelector = '';
    let tableNames = String(input).split('.');

    let fieldName = tableNames.splice(-1, 1).toString();

    fkSelector = '[' + tableNames.join('->') + '].[' + fieldName + ']';

    return fkSelector;
};

// Convert single FK selector. Example Quality.Name to [Quality].[Name]
// eslint-disable-next-line no-unused-vars
const formatFK = (input) => {
    let fkSelector = '';

    if (input.includes('.')) {
        let parts = input.split('.');
        fkSelector = `[${parts[0]}].[${parts[1]}]`;
    } else {
        fkSelector = '[' + input + ']';
    }

    return fkSelector;

    // eslint-disable-next-line no-unreachable
    let splittedInput = String(input).split('.');

    if (splittedInput.length === 1) {
        fkSelector = '`' + splittedInput[0] + '`';
    } else {
        fkSelector = splittedInput.map((i) => '`' + i + '`').join('.');
    }

    return fkSelector;
};

/**
 *
 * @param {*} body body object from request.
 * @param {*} model model name.
 * @returns sortable array.
 */
const generateSortable = async (body, model, columnOptions) => {
    let modelSortable = [];

    // fields to be sorted with. Default [].
    let mainSort = body.sort ? body.sort : [];

    // fields to be sorted when group is used. Default [].
    let groupSort = body?.group ? body?.group : [];

    // common array which can be used for regular sorting as well as sorting present in the group.
    let sortables = [...mainSort, ...groupSort];

    sortables.forEach((item) => {
        // check if selector is Foreign Key.
        let isFK = checkFK(item.selector);

        let colOpt = columnOptions[item.selector];
        // For Normal Fields
        if (!isFK || colOpt) {
            let result = sortWithLiteral(item, item.selector, model, colOpt);
            modelSortable.push(result);
            return true;
        }
        // For Foreign Keys
        else {
            let fkSelector = formatMultilevelFK(item.selector);

            let result = sortWithLiteral(item, fkSelector, model);

            modelSortable.push(result);
        }
    });

    if (!modelSortable.length) {
        modelSortable.push(['CreatedOn', 'DESC']);
    }

    return modelSortable;
};

/**
 *
 * @param {*} body body object from request.
 * @param {*} model model name.
 * @returns grouping array
 */
const generateGroupObject = (groupData, model, columnOptions = []) => {
    let attributes = {};

    let groupBy = [];

    // ** for single grouping
    if (groupData.length >= 1) {
        // check if any FK is present in item
        let isFK = checkFK(groupData[0].selector);

        if (!isFK) {
            let colOpt = columnOptions[groupData[0].selector];
            if (colOpt) {
                attributes = [
                    [colOpt.value, 'key'],
                    [db.Sequelize.fn('COUNT', db.Sequelize.literal('*')), 'count'],
                ];
                groupBy = [colOpt.value];
            } else {
                attributes = [
                    [db.Sequelize.col(`${model}.` + groupData[0].selector), 'key'],
                    [db.Sequelize.fn('COUNT', db.Sequelize.literal('*')), 'count'],
                ];
                groupBy = [`${model}.` + groupData[0].selector];
            }
        }
        // when selector is foreign key.
        else {
            let fkSelector = formatMultilevelFK(groupData[0].selector);

            attributes = [
                [db.Sequelize.col(fkSelector), 'key'],
                [db.Sequelize.fn('COUNT', db.Sequelize.col(fkSelector)), 'count'],
            ];

            let myGroupBy = fkSelector;
            // let myGroupBy = '`' + groupData[0].selector + '`';
            groupBy = [db.Sequelize.literal(myGroupBy)];
        }
    }

    let groupingObj = {
        attributes: attributes,
        group: groupBy,
    };

    return groupingObj;
};

/**
 *
 * @param {*} fieldName field name
 * @param {*} operatorName operator
 * @param {*} fieldValue filter value
 * @param {*} columnOptions column options
 * @param {*} model model name
 * @returns formatted field with sequelize conditions
 */
const formatField = (fieldName, operator, fieldValue, columnOptions, model) => {
    if (fieldValue?.length > 0 && typeof fieldValue !== 'number') {
        fieldValue = fieldValue.toString();
    }

    let obj = {};

    let columnOpt = columnOptions[fieldName];

    // check if selector is fk.
    let isFK = checkFK(fieldName);

    let fieldKey = fieldName;
    if (isFK) {
        fieldKey = '$' + `${fieldName}` + '$';
    }

    if (columnOpt) {
        if (!obj[Op.and] || !Array.isArray(obj[Op.and])) obj[Op.and] = [];
        obj[Op.and].push(
            db.Sequelize.where(columnOpt.value, {
                [sequelizeOperators[operator].key]:
                    sequelizeOperators[operator].starts && sequelizeOperators[operator].ends
                        ? sequelizeOperators[operator].starts + `${fieldValue}` + sequelizeOperators[operator].ends
                        : `${fieldValue}`,
            })
        );
    } else {
        if (sequelizeOperators[operator].starts && sequelizeOperators[operator].ends) {
            obj[fieldKey] = {
                [sequelizeOperators[operator].key]:
                    sequelizeOperators[operator].starts + `${fieldValue}` + sequelizeOperators[operator].ends,
            };
        } else {
            obj[fieldKey] = {
                [sequelizeOperators[operator].key]: fieldValue,
            };
        }
        // obj[fieldKey] = {
        //     [sequelizeOperators[operator].key]: sequelizeOperators[operator].starts + `${fieldValue}` + sequelizeOperators[operator].ends,
        // };
    }

    return obj;
};

/**
 *
 * @param {*} queryFilters filters from body.
 * @param {*} model model name
 * @param {*} columnOptions column options
 * @returns sequelize converted filters
 */
const generateFilters = (queryFilters, model, columnOptions) => {
    //? For DevExpress [0] is field, [1] is operator, and [2] is value.
    const operator = queryFilters[1];

    const conditions = queryFilters
        .filter((i) => !groupSymbols.includes(i)) // filter out (or, and) field
        .map((condition) => {
            // check if it is an array
            if (Array.isArray(condition)) {
                // if child is also array then do recursion
                if (condition.find((f1) => Array.isArray(f1))) {
                    return generateFilters(condition, model, columnOptions);
                } else {
                    if (condition.length == 3) {
                        let fieldName = condition[0];
                        let operatorName = condition[1];
                        let fieldValue = condition[2];

                        // creating conditions as per the sequelize requirement
                        return formatField(fieldName, operatorName, fieldValue, columnOptions, model);
                    }
                }
            } else {
                return condition;
            }
        });

    if (operator === 'and' || operator === 'or') {
        if (operator == 'and') {
            return { [Op.and]: conditions };
        } else if (operator == 'or') {
            return { [Op.or]: conditions };
        }
    } else {
        if (conditions.length === 1) {
            return conditions[0];
        } else {
            return conditions;
        }
    }
};

//* Accessing nested property of any object by its key path
function accessPropertyByPath(obj, path) {
    let result = obj;
    result = result['key'];

    // const keys = path.split('.');
    // for (let key of keys) {
    //     if (Object.prototype.hasOwnProperty.call(result, key)) {
    //         result = result[key];
    //     } else {
    //         // eslint-disable-next-line no-console
    //         console.log(`Property '${path}' not found`);
    //         return null;
    //     }
    // }
    return result;
}

//* Formatting Dates for date group in header
/**
 *
 * @param {*} allData all data from findAll.
 * @param {*} queryGroup group from body.
 * @returns group of Year -> Month -> Day
 */
const convertDates = (allData, queryGroup) => {
    let dateFieldName = queryGroup[0].selector;
    const output = [];

    // Group dates by year
    const groupedByYear = allData.reduce((acc, item) => {
        const yearValue = accessPropertyByPath(item, dateFieldName);
        const year = new Date(yearValue).getFullYear();

        if (!acc[year]) {
            acc[year] = [];
        }

        acc[year].push(item);
        return acc;
    }, {});

    // Convert grouped dates to the desired nested format
    for (const year in groupedByYear) {
        const months = groupedByYear[year].reduce((acc, item) => {
            const monthValue = accessPropertyByPath(item, dateFieldName);

            const month = new Date(monthValue).getMonth() + 1; // Months are 0-indexed

            if (!acc[month]) {
                acc[month] = [];
            }

            const dateKeyValue = accessPropertyByPath(item, dateFieldName);

            const dateKey = new Date(dateKeyValue).getDate();
            if (!acc[month].some((dateItem) => dateKeyValue === dateKey)) {
                let checkRepetition = acc[month].map((m1) => m1.key).includes(dateKey);

                // avoiding date repetition in same month
                if (!checkRepetition) {
                    acc[month].push({ key: dateKey, items: null });
                }
            }

            return acc;
        }, {});

        const yearObj = {
            key: parseInt(year),
            items: Object.keys(months).map((month) => ({
                key: parseInt(month),
                items: months[month],
            })),
        };

        output.push(yearObj);
    }

    return output;
};

/**
 *
 * @param {*} totalSummary summary object from body
 * @param {*} model model name
 * @returns array of summary objects
 */
const generateSummaries = (totalSummary, model, columnOptions) => {
    let summaryAttributes = [];

    if (totalSummary.length) {
        totalSummary
            .filter((f1) => summaryGroup.includes(f1.summaryType))
            .map((item, index) => {
                let fieldName = item.selector;
                let summaryType = item.summaryType;

                let isFK = checkFK(fieldName);
                if (!isFK) {
                    fieldName = model + '.' + fieldName;
                } else {
                    fieldName = formatMultilevelFK(fieldName);
                }

                let colOpt = columnOptions[item.selector];

                if (colOpt) {
                    summaryAttributes.push([db.Sequelize.fn(summaryType, colOpt.value), `${summaryType} + ${index}`]);
                } else {
                    summaryAttributes.push([db.Sequelize.fn(summaryType, db.Sequelize.col(fieldName)), `${summaryType} + ${index}`]);
                }
            });
    }

    return summaryAttributes;
};

/**
 *
 * @param {*} queryGroup group data from body.
 * @param {*} allData all records from findAll
 * @returns formatted group data
 */
const formatMultipleGrouping = async (queryGroup, allData) => {
    function groupByRecursive(array, groupingFields) {
        if (groupingFields.length === 0) {
            return array;
        }

        const grouped = _.groupBy(array, groupingFields[0]);

        return _.map(grouped, (group, key) => {
            return {
                key,
                items: groupByRecursive(group, groupingFields.slice(1)),
                count: group.length, // Assuming you want to count the number of items in each group
            };
        });
    }

    const groupingFields = queryGroup.map((m1) => m1.selector);

    const groupedData = await groupByRecursive(allData, groupingFields);

    return groupedData;
};

// it is used to make attributes as empty array in all include joins.
const removeAttributes = (include) => {
    if (Array.isArray(include) && include.length > 0) {
        return include.map((m1) => {
            if (m1.include && m1.include.length > 0) {
                return {
                    ...m1,
                    attributes: [],
                    include: removeAttributes(m1.include),
                };
            } else {
                return {
                    ...m1,
                    attributes: [],
                };
            }
        });
    }
};

/**
 *
 * @param {*} bodyGroup group from body.
 * @param {*} allData all records from findAll.
 * @returns
 */
const formattingGroupedData = async (bodyGroup, allData) => {
    allData = JSON.parse(JSON.stringify(allData));
    const groupData = bodyGroup && bodyGroup.length > 0 ? bodyGroup : [];

    if (groupData.length == 0) return allData;

    let responseArr = [...allData];
    if (groupData.length === 1) {
        responseArr = allData.map((m1) => {
            return {
                ...m1,
                items: null,
            };
        });
        return responseArr;
    } else if (groupData.length > 1) {
        if (groupData.find((f1) => f1.groupInterval && dateGroup.includes(f1.groupInterval))) {
            responseArr = convertDates(allData, groupData);
        } else {
            if (groupData.length > 1) {
                responseArr = await formatMultipleGrouping(groupData, allData);
            } else {
                responseArr = allData
                    .filter((f1) => f1.key)
                    .map((m1) => {
                        return {
                            ...m1,
                            items: null,
                        };
                    });
            }
        }
        return responseArr;
    }

    return responseArr;
};

/**
 *
 * @param {*} body req.body which contains DevExtreme filter object.
 * @param {*} model model name on which filters is applied.
 * @param {*} include array of models included in main findAll.
 * @param {*} columnOptions unique column options for usage as per requirements.
 * @param {*} fetchAttributes default attributes to fetch. If not passed all columns will be fetched.
 * @param {*} createUpdate { createdBy: true, updatedBy: true }. Pass false to exclude.
 * @param {*} defaultSorting default sorting object. If not passed [[`createdAt`, 'DESC']] will be used.
 * @returns skipAndTake, whereCondition, include, attributes, order, group, summaryAttributes, includeWithoutAttributes
 */
const devExtremeFilters = async (
    body,
    model,
    includes,
    columnOptions = {},
    fetchAttributes = {},
    createUpdate = { createdBy: true, updatedBy: true },
    defaultSorting
) => {
    // // adding default column options for createdBy and updatedBy
    // if (createUpdate.createdBy) columnOptions['CreatedByUser.fullName'] = { value: createdByFullName };
    // if (createUpdate.updatedBy) columnOptions['UpdatedByUser.fullName'] = { value: updatedByFullName };

    // Models to be included.
    let defaultIncludes = includes;

    // Object with [] applied to all models in include
    let includeWithoutAttributes = await removeAttributes(includes);

    // Check if grouping is applied.
    let groupData = body?.group ? body?.group : [];

    //* If group is done than need to includes models with attributes []. For single level of group.
    if (groupData.length === 1) {
        defaultIncludes = includeWithoutAttributes;
    }

    //* Skip and Take Object
    let skipAndTake = {};

    //* Order/Sort Object. Default Created Descending.
    let sortOrder = [['CreatedOn', 'DESC']];

    if (defaultSorting?.length >= 1) sortOrder = defaultSorting;

    //* Summary Attributes
    let summaryAttributes = {};

    //* default fetch attributes. Only used when grouping is not done.
    let attributes = {};
    if (groupData.length === 0 || groupData.length > 1) attributes = fetchAttributes;

    //* Array of Group Objects
    let group = [];

    //* Model Conditions
    let whereCondition = {};

    //* pagination
    if (body?.skip || body?.take) skipAndTake = pagination(body);

    //* Sorting is applied when Sort object is present in body as well as when grouping.
    if (body?.sort || groupData.length > 0) sortOrder = await generateSortable(body, model, columnOptions);

    //* Summary
    if (body?.totalSummary) {
        let result = generateSummaries(body.totalSummary, model, columnOptions);

        if (result.length > 0) {
            summaryAttributes = result;
        }
    }

    // ** search filters
    if (body?.filter) {
        let queryFilters = body.filter ? body.filter : [];

        // Check if filters is array. If not then convert to nested array.
        if (queryFilters && !queryFilters.find((f1) => Array.isArray(f1))) {
            queryFilters = [[...queryFilters]];
        }
        whereCondition = await generateFilters(queryFilters, model, columnOptions);
    }

    // ** grouping
    if (groupData.length === 1) {
        let groupRes = generateGroupObject(groupData, model, columnOptions);
        attributes = groupRes.attributes;
        group = groupRes.group;
    }

    if (Object.keys(columnOptions).length > 0 && groupData?.length == 0) {
        let addCustomCols = Object.keys(columnOptions)
            .filter((i) => columnOptions[i].attribute != false)
            .map((i) => {
                return [columnOptions[i].value, i];
            });
        if (attributes && attributes?.length > 0 && Object.keys(columnOptions).length > 0) {
            attributes.push(...addCustomCols);
        } else {
            attributes = {
                include: addCustomCols,
            };
        }
    }

    //! Do not remove
    //* Added this to overwrite sequelize default order for id when offset and limit is used.
    if (groupData.length === 1) {
        if (attributes && Array.isArray(attributes)) {
            attributes.push([db.Sequelize.fn('MAX', db.Sequelize.col(`${model}.Id`)), 'Id']);
        }
        if (sortOrder && Array.isArray(sortOrder)) {
            sortOrder.push(['Id', 'ASC']);
        }
    }

    let result = {
        limit: skipAndTake.limit,
        offset: skipAndTake.offset,
        dxCondition: whereCondition,
        include: defaultIncludes,
        attributes: attributes,
        order: sortOrder,
        group: group,
        summaryAttributes: summaryAttributes,
        includeWithoutAttributes: includeWithoutAttributes,

        fetchOptions: {
            limit: skipAndTake.limit,
            offset: skipAndTake.offset,
            where: {
                deletedAt: null,
                ...whereCondition,
            },
            include: defaultIncludes,
            attributes: attributes,
            order: sortOrder,
            group: group,
        },

        summaryOptions: {
            where: {
                deletedAt: null,
                ...whereCondition,
            },
            attributes: summaryAttributes,
            include: includeWithoutAttributes,
            raw: true,
        },

        countOptions: {
            where: {
                deletedAt: null,
                ...whereCondition,
            },
            include: includeWithoutAttributes,
        },
    };
    return result;
};

module.exports = {
    formattingGroupedData,
    devExtremeFilters,
};
