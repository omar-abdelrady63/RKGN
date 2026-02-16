const CodeGenerator = require('../services/CodeGenerator');
const fs = require('fs');
const path = require('path');

const mockProject = {
    projectSlug: 'laravel-test-project',
    language: 'php',
    framework: 'laravel',
    database: {
        type: 'mysql',
        config: {}
    },
    models: [
        {
            name: 'Post',
            crud: true,
            fields: [
                { name: 'title', type: 'String', required: true },
                { name: 'content', type: 'String', required: true },
                { name: 'is_active', type: 'Boolean', default: true }
            ]
        }
    ]
};

async function testGenerator() {
    try {
        console.log('Testing Laravel Generator...');
        const generator = new CodeGenerator(mockProject);
        // console.log('generator.getLaravelFieldType:', generator.getLaravelFieldType);
        const files = await generator.generate();

        console.log(`Generated ${files.length} files.`);
        files.forEach(f => console.log(` - ${f.path}`));

        const composerJson = files.find(f => f.path === 'composer.json');
        if (composerJson) {
            console.log('\ncomposer.json content start:');
            console.log(composerJson.content.substring(0, 200));
        }

    } catch (error) {
        fs.writeFileSync('error.log', error.stack);
        console.error('Test Failed:', error);
    }
}

testGenerator();
