
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const fs = require('fs');

async function run() {
    try {
        console.log("Starting reproduction script...");
        const currentCode = "console.log('hello world');";
        const userInstruction = "Change hello world to hello universe";
        const fileContext = "test.js";

        console.log("Listing available models...");
        const apiKey = process.env.GEMINI_API_KEY;
        const fetchResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        const data = await fetchResponse.json();

        if (data.error) {
            console.error("Error listing models:", data.error);
            fs.writeFileSync('models_error.log', JSON.stringify(data.error, null, 2));
        } else {
            console.log("Writing models to models.log...");
            let allModels = data.models || [];
            let nextPageToken = data.nextPageToken;

            while (nextPageToken) {
                console.log("Fetching next page...");
                const nextResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}&pageToken=${nextPageToken}`);
                const nextData = await nextResponse.json();
                if (nextData.models) {
                    allModels = allModels.concat(nextData.models);
                }
                nextPageToken = nextData.nextPageToken;
            }

            const modelNames = allModels.map(m => m.name);
            fs.writeFileSync('models.log', JSON.stringify(modelNames, null, 2));
            console.log("Written models to models.log");
        }

        // Try explicit model version
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const prompt = `TEST PROMPT`;

        console.log("Generating content with gemini-2.5-flash...");
        const result = await model.generateContent(prompt);
        console.log("Content generated.");
        const response = await result.response;
        console.log("Response received.");
        const text = response.text();
        console.log("Text extracted:", text);

    } catch (err) {
        console.error("Error reproducing issue");
        const errorLog = {
            message: err.message,
            stack: err.stack,
            response: err.response ? {
                status: err.response.status,
                statusText: err.response.statusText,
                data: err.response.data
            } : "No response object"
        };
        fs.writeFileSync('error.log', JSON.stringify(errorLog, null, 2));
    }
}


run();
