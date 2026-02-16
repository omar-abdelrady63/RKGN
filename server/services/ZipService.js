const JSZip = require('jszip');

class ZipService {
    async createZip(files) {
        const zip = new JSZip();

        files.forEach(file => {
            zip.file(file.path, file.content);
        });

        return await zip.generateAsync({ type: 'nodebuffer' });
    }
}

module.exports = ZipService;
