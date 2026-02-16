const fs = require('fs');
const path = require('path');
const logFile = path.join(__dirname, 'verification_log.txt');

const CodeGenerator = require('../services/CodeGenerator');

function log(msg) {
    console.log(msg);
    fs.appendFileSync(logFile, msg + '\n');
}

async function testSpringBoot() {
    log('--- Testing Spring Boot Generation ---');

    const projectBase = {
        projectName: 'Demo Project',
        projectSlug: 'demo-project',
        language: 'java',
        framework: 'spring_boot',
        models: [
            {
                name: 'User',
                crud: true,
                fields: [
                    { name: 'username', type: 'String' },
                    { name: 'age', type: 'Number' }
                ]
            }
        ]
    };

    // 1. MySQL
    log('\n[TEST] MySQL Configuration');
    const mysqlProject = {
        ...projectBase,
        database: { type: 'mysql' }
    };
    try {
        const generator = new CodeGenerator(mysqlProject);
        const files = await generator.generate();

        const pom = files.find(f => f.path === 'pom.xml');
        if (!pom || !pom.content.includes('mysql-connector-java')) {
            log('FAIL: MySQL pom.xml missing or incorrect');
        } else {
            log('PASS: MySQL pom.xml detected');
        }

        const appProp = files.find(f => f.path === 'src/main/resources/application.properties');
        if (!appProp || !appProp.content.includes('jdbc:mysql')) {
            log('FAIL: MySQL application.properties missing or incorrect');
        } else {
            log('PASS: MySQL application.properties detected');
        }

    } catch (e) {
        log('FAIL: MySQL Generation Error ' + e);
    }

    // 2. PostgreSQL
    log('\n[TEST] PostgreSQL Configuration');
    const pgProject = {
        ...projectBase,
        database: { type: 'postgresql' }
    };
    try {
        const generator = new CodeGenerator(pgProject);
        const files = await generator.generate();

        const pom = files.find(f => f.path === 'pom.xml');
        if (!pom || !pom.content.includes('postgresql')) {
            log('FAIL: PostgreSQL pom.xml missing or incorrect');
        } else {
            log('PASS: PostgreSQL pom.xml detected');
        }

    } catch (e) {
        log('FAIL: PostgreSQL Generation Error ' + e);
    }

    // 3. MongoDB
    log('\n[TEST] MongoDB Configuration');
    const mongoProject = {
        ...projectBase,
        database: { type: 'mongodb' }
    };
    try {
        const generator = new CodeGenerator(mongoProject);
        const files = await generator.generate();

        const pom = files.find(f => f.path === 'pom.xml');
        if (!pom || !pom.content.includes('spring-boot-starter-data-mongodb')) {
            log('FAIL: MongoDB pom.xml missing or incorrect');
        } else {
            log('PASS: MongoDB pom.xml detected');
        }

        const modelFile = files.find(f => f.path.includes('User.java'));
        if (!modelFile || !modelFile.content.includes('@Document')) {
            log('FAIL: MongoDB Model missing @Document annotation');
        } else {
            log('PASS: MongoDB Model detected');
        }

    } catch (e) {
        log('FAIL: MongoDB Generation Error ' + e);
    }
}

// Clear log file
if (fs.existsSync(logFile)) fs.unlinkSync(logFile);
testSpringBoot();
