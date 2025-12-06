function KendoGridFilterSequelizeConverter() {
    var translations = {
        eq: '',
        gt: '$gt',
        gte: '$gte',
        isnotnull: '$ne',
        isnull: '',
        lt: '$lt',
        lte: '$lte',
        neq: '$ne',
        contains: '$like',
        doesnotcontain: '$notLike',
        isempty: '',
        isnotempty: '$ne',
        endswith: '$endsWith',
        startswith: '$startsWith',
    };

    this.resolveFilter = function (filter) {
        if (!filter || !filter.logic || !filter.filters) throw 'Invalid filter format';

        if (filter.filters.length == 0) return null;

        var where = {};
        var logic = '$' + filter.logic;
        where[logic] = [];

        for (var i = 0; i < filter.filters.length; i++) {
            if (filter.filters[i].logic) {
                var a = this.resolveFilter(filter.filters[i]);
                if (!a) continue;

                where[logic].push(a);
            } else {
                where[logic].push(addSimpleCondition(filter.filters[i]));
            }
        }

        return where;
    };

    function addSimpleCondition(filter) {
        var item = translateFieldCondition(filter);

        var toInsert = {};
        if (item.name == '') {
            toInsert[filter.field] = item.value;
        } else {
            toInsert[filter.field] = {};
            toInsert[filter.field][item.name] = item.value;
        }

        return toInsert;
    }

    function translateFieldCondition(filter) {
        var item = {};
        item.name = translations[filter.operator];
        item.name = translations[filter.operator];

        var value = filter.value;
        if (filter.operator == 'isnull' || filter.operator == 'isnotnull') {
            value = null;
        } else if (filter.operator == 'isempty' || filter.operator == 'isnotempty') {
            value = '';
        } else if (filter.operator == 'contains' || filter.operator == 'doesnotcontain') {
            value = '%' + filter.value + '%';
        } else if (filter.operator == 'startswith') {
            value = filter.value + '%';
        } else if (filter.operator == 'endswith') {
            value = '%' + filter.value;
        }

        item.value = value;
        return item;
    }
}

module.exports = KendoGridFilterSequelizeConverter;
