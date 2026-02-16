const CodeGenerator = require('../services/CodeGenerator');
const fs = require('fs');
const path = require('path');
const logFile = path.join(__dirname, 'verification_log_all.txt');

function log(msg) {
    console.log(msg);
    fs.appendFileSync(logFile, msg + '\n');
}

async function verifyAllTemplates() {
    log('--- Verifying All Templates for README and .env ---');

    const testCases = [
        {
            name: 'Express (JS) + MongoDB',
            project: {
                projectSlug: 'express-test',
                language: 'javascript',
                framework: 'express',
                database: { type: 'mongodb' }
            },
            checks: ['README.md', '.env']
        },
        {
            name: 'NestJS (TS) + MongoDB',
            project: {
                projectSlug: 'nest-test',
                language: 'typescript',
                framework: 'nest',
                database: { type: 'mongodb' }
            },
            checks: ['README.md', '.env']
        },
        {
            name: 'Laravel (PHP) + MySQL',
            project: {
                projectSlug: 'laravel-test',
                language: 'php',
                framework: 'laravel',
                database: { type: 'mysql' }
            },
            checks: ['README.md']
        },
        {
            name: 'Spring Boot (Java) + PostgreSQL',
            project: {
                projectSlug: 'spring-test',
                language: 'java',
                framework: 'spring_boot',
                database: { type: 'postgresql' }
            },
            checks: ['README.md']
        },
        {
            name: 'Django (Python) + PostgreSQL',
            project: {
                projectSlug: 'django-test',
                language: 'python',
                framework: 'django',
                database: { type: 'postgresql' }
            },
            checks: ['README.md', '.env']
        },
        {
            name: 'ASP.NET Core (C#) + MSSQL',
            project: {
                projectSlug: 'aspnet-test',
                language: 'csharp',
                framework: 'aspnet',
                database: { type: 'mssql' }
            },
            checks: ['README.md']
        }
    ];

    let allPass = true;

    for (const test of testCases) {
        log(`\n[TEST] ${test.name}`);
        try {
            const generator = new CodeGenerator(test.project);
            const files = await generator.generate();

            for (const check of test.checks) {
                const file = files.find(f => f.path === check);
                if (!file) {
                    log(`FAIL: Missing ${check}`);
                    allPass = false;
                } else if (!file.content || file.content.trim().length === 0) {
                    log(`FAIL: Empty content in ${check}`);
                    allPass = false;
                } else {
                    log(`PASS: ${check} generated`);
                }
            }

        } catch (err) {
            log(`FAIL: Generation error - ${err.message}`);
            log(err.stack);
            allPass = false;
        }
    }

    if (allPass) {
        log('\n--- ALL TESTS PASSED ---');
    } else {
        log('\n--- SOME TESTS FAILED ---');
    }
}

// Clear log
if (fs.existsSync(logFile)) fs.unlinkSync(logFile);
verifyAllTemplates();
