const fs = require('fs');
const path = require('path');
const { Sequelize } = require('sequelize');
const db = require('../../models/index.js');
const enums = require('../../enum.js');

async function FetchAndWriteTranslations(Language, Type) {
    try {
        const dbTranslations = await db.Translation.findAll({
            attributes: ['Id', 'Value', [Sequelize.col('Label.Name'), 'LabelName']],
            where: {
                IsDeleted: false,
                LanguageId: Language.Id,
            },
            include: [
                {
                    model: db.Label,
                    as: 'Label',
                    attributes: [],
                    where: {
                        IsDeleted: false,
                        Type,
                    },
                },
            ],
            oder: [[Sequelize.col('Label.Name'), 'ASC']],
            raw: true,
        });

        // if (dbTranslations.length === 0) return true;

        // Organize translations by language
        const translationsByLanguage = dbTranslations.reduce((acc, translation) => {
            const { LabelName, Value } = translation;
            if (!acc) {
                acc = {};
            }
            acc[LabelName] = Value.trim();
            return acc;
        }, {});

        await saveFile(Language.Code, translationsByLanguage, Type);

        return true;
    } catch (error) {
        // eslint-disable-next-line no-console
        console.log('Error generating file:', error.message);
    }
}

async function saveFile(langCode, translations, Type) {
    const translationType = Type === enums.TranslationType.Web ? 'web' : 'mobile';
    const filePath = path.join(__dirname, `./../../translations/${translationType}/${langCode}.json`);
    fs.writeFileSync(filePath, JSON.stringify(translations, null, 2));
}

async function GenerateJSONFiles(lang) {
    await Promise.all([
        FetchAndWriteTranslations(lang, enums.TranslationType.Web),
        FetchAndWriteTranslations(lang, enums.TranslationType.Mobile),
    ]);
}

async function RegenerateAllTranslation() {
    const dbLanguage = await db.Language.findAll({
        where: {
            IsDeleted: false,
        },
        raw: true,
    });

    for (const lang of dbLanguage) {
        await GenerateJSONFiles(lang);
    }

    return true;
}

module.exports = {
    FetchAndWriteTranslations,
    RegenerateAllTranslation,
    GenerateJSONFiles,
};
