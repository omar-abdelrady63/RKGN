const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post('/edit', async (req, res) => {
    try {
        const { currentCode, userInstruction, fileContext, language } = req.body;

        if (!currentCode || !userInstruction) {
            return res.status(400).json({ msg: 'Please provide code and instruction' });
        }

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const prompt = `
        You are an expert coding assistant specializing in ${language || 'software development'}.
        Your task is to modify the provided code according to the user's instruction.
        
        CONTEXT:
        File: ${fileContext || 'Unknown File'}
        Language: ${language || 'Unknown'}
        
        USER INSTRUCTION:
        "${userInstruction}"
        
        CURRENT CODE:
        \`\`\`
        ${currentCode}
        \`\`\`
        
        RESPONSE GUIDELINES:
        1. Return ONLY the updated code.
        2. Do NOT include markdown backticks (e.g. \`\`\`javascript).
        3. Do NOT include any conversational text, explanations, or comments before/after the code.
        4. If the instruction is impossible or unclear, return the original code with a comment explaining why at the top.
        5. Preserve the original indentation and style as much as possible.
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        let text = response.text();

        text = text.replace(/^```[a-z]*\n/i, '').replace(/\n```$/, '');

        res.json({ updatedCode: text });

    } catch (err) {
        console.error('AI Edit Error:', err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
