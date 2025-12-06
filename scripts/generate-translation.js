const { RegenerateAllTranslation } = require('../controller/localization/files.controller');

async function GenerateTranslation() {
    try {
        await RegenerateAllTranslation();
    } catch (error) {
        // eslint-disable-next-line no-console
        console.log('Error Generating translation files - ', error.message);
    } finally {
        process.exit();
    }
}

GenerateTranslation();
