const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Project = require('./models/Project');

dotenv.config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected...');

        const projects = await Project.find().sort({ createdAt: -1 }).limit(5);
        const fs = require('fs');
        if (projects.length === 0) {
            fs.writeFileSync('projects.json', JSON.stringify([]));
        } else {
            fs.writeFileSync('projects.json', JSON.stringify(projects.map(p => ({ id: p._id, name: p.projectName }))));
        }
        console.log('Project list written to projects.json');

        process.exit(0);
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
};

connectDB();
