export const getLanguageFromFilename = (filename) => {
  if (!filename) return 'plaintext';
  const base = filename.split('/').pop().toLowerCase();
  if (base === 'dockerfile') return 'dockerfile';
  const ext = base.split('.').pop();
  const map = {
    js: 'javascript',
    jsx: 'javascript',
    ts: 'typescript',
    tsx: 'typescript',
    json: 'json',
    html: 'html',
    css: 'css',
    scss: 'scss',
    less: 'less',
    md: 'markdown',
    ejs: 'html',
    py: 'python',
    java: 'java',
    c: 'c',
    cpp: 'cpp',
    h: 'cpp',
    hpp: 'cpp',
    cs: 'csharp',
    go: 'go',
    rs: 'rust',
    php: 'php',
    rb: 'ruby',
    sql: 'sql',
    yaml: 'yaml',
    yml: 'yaml',
    toml: 'ini',
    xml: 'xml',
    sh: 'shell',
    bash: 'shell',
    zsh: 'shell',
    dockerfile: 'dockerfile',
    r: 'r',
    swift: 'swift',
    kt: 'kotlin',
    dart: 'dart',
    lua: 'lua',
  };
  return map[ext] || 'plaintext';
};

export const buildFileTree = (files) => {
  const root = {};

  files.forEach((file) => {
    const parts = file.path.split('/');
    let current = root;

    parts.forEach((part, index) => {
      const isLastPart = index === parts.length - 1;

      if (!current[part]) {
        current[part] = {
          name: part,
          path: isLastPart ? file.path : parts.slice(0, index + 1).join('/'),
          type: isLastPart ? 'file' : 'folder',
          children: {},
          content: isLastPart ? file.content : null,
        };
      }

      if (!isLastPart) {
        current = current[part].children;
      }
    });
  });

  return root;
};

export const sortFileNodes = (nodes) =>
  Object.values(nodes).sort((a, b) => {
    if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
