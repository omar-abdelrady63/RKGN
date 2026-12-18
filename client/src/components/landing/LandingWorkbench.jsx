import { useState, useRef, useEffect } from 'react';
import { Box, Typography, Stack } from '@mui/material';
import { Folder, FileCode2, Database, Check, Copy } from 'lucide-react';
import { STACK_CATALOG } from '../../data/stacks';
import { FONT_MONO, EASE_STANDARD, TOKENS } from '../../theme/tokens';

const t = TOKENS.dark;

function tokenizeLine(line) {
  const keywords = /\b(const|let|var|return|require|module|exports|import|from|export|class|constructor|private|readonly|public|namespace|use|protected|package|from|def|new|true|false|int|string|bool|void)\b/g;
  const parts = [];
  let lastIndex = 0;
  let match;

  if (line.trim().startsWith('//') || line.trim().startsWith('#')) {
    return [{ text: line, color: t.textMuted }];
  }

  while ((match = keywords.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: line.slice(lastIndex, match.index), color: t.textPrimary });
    }
    parts.push({ text: match[0], color: t.accentText });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < line.length) {
    parts.push({ text: line.slice(lastIndex), color: t.textPrimary });
  }

  return parts.length ? parts : [{ text: line || ' ', color: t.textPrimary }];
}

export default function LandingWorkbench({ activeFramework, onSelectFramework }) {
  const [internalFramework, setInternalFramework] = useState(STACK_CATALOG[0].framework);
  const [copied, setCopied] = useState(false);
  const tabRefs = useRef([]);
  const copyTimerRef = useRef(null);
  const selectedKey = activeFramework || internalFramework;
  const setSelectedKey = onSelectFramework || setInternalFramework;

  const activeIndex = Math.max(
    0,
    STACK_CATALOG.findIndex((s) => s.framework === selectedKey)
  );
  const activeStack = STACK_CATALOG[activeIndex] || STACK_CATALOG[0];
  const codeLines = activeStack.snippet.split('\n');

  useEffect(() => () => clearTimeout(copyTimerRef.current), []);

  const handleTabKeyDown = (event, index) => {
    const count = STACK_CATALOG.length;
    let nextIndex = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % count;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + count) % count;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = count - 1;

    if (nextIndex !== null) {
      event.preventDefault();
      setSelectedKey(STACK_CATALOG[nextIndex].framework);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(activeStack.snippet);
      setCopied(true);
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard write unavailable in non-secure contexts
    }
  };

  return (
    <Box
      id="workbench"
      sx={{
        width: '100%',
        minWidth: 0,
        scrollMarginTop: '76px',
        borderRadius: '14px',
        border: `1px solid ${t.borderDefault}`,
        backgroundColor: t.bgSurface,
        overflow: 'hidden',
        boxShadow: '0 24px 64px rgba(0, 0, 0, 0.48)',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1,
          px: 2,
          py: 1.25,
          borderBottom: `1px solid ${t.borderSubtle}`,
          backgroundColor: t.bgCanvas,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: 'rgba(238,241,246,0.16)' }} />
          <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: 'rgba(238,241,246,0.16)' }} />
          <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: 'rgba(238,241,246,0.16)' }} />
          <Typography
            component="span"
            sx={{
              ml: 1,
              fontFamily: FONT_MONO,
              fontSize: '0.75rem',
              color: t.textMuted,
            }}
          >
            rkgn-preview / {activeStack.framework}
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
            fontFamily: FONT_MONO,
            fontSize: '0.72rem',
            color: t.positive,
          }}
        >
          <Check size={13} strokeWidth={2} />
          <span>Ready to export</span>
        </Box>
      </Box>

      <Box
        role="tablist"
        aria-label="Backend frameworks"
        sx={{
          display: 'flex',
          overflowX: 'auto',
          px: 1.5,
          py: 1,
          gap: 0.75,
          borderBottom: `1px solid ${t.borderSubtle}`,
          backgroundColor: t.bgBase,
        }}
      >
        {STACK_CATALOG.map((stack, index) => {
          const isActive = stack.framework === activeStack.framework;
          return (
            <Box
              key={stack.framework}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={`workbench-tab-${stack.framework}`}
              component="button"
              type="button"
              role="tab"
              tabIndex={isActive ? 0 : -1}
              aria-selected={isActive}
              aria-controls="workbench-tabpanel"
              onClick={() => setSelectedKey(stack.framework)}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
              sx={{
                appearance: 'none',
                border: '1px solid',
                borderColor: isActive ? t.accentBorder : 'transparent',
                backgroundColor: isActive ? t.accentSubtle : 'transparent',
                color: isActive ? t.textPrimary : t.textSecondary,
                borderRadius: '6px',
                px: 1.5,
                py: 0.75,
                fontFamily: 'inherit',
                fontSize: '0.8125rem',
                fontWeight: 500,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: `background-color 140ms ${EASE_STANDARD}, color 140ms ${EASE_STANDARD}, border-color 140ms ${EASE_STANDARD}`,
                '&:hover': {
                  color: t.textPrimary,
                  backgroundColor: isActive ? t.accentSubtle : t.bgRaised,
                },
              }}
            >
              {stack.frameworkLabel}
            </Box>
          );
        })}
      </Box>

      <Box
        id="workbench-tabpanel"
        role="tabpanel"
        aria-labelledby={`workbench-tab-${activeStack.framework}`}
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '184px minmax(0, 1fr)' },
          minHeight: 330,
        }}
      >
        <Box
          sx={{
            borderRight: { xs: 'none', sm: `1px solid ${t.borderSubtle}` },
            borderBottom: { xs: `1px solid ${t.borderSubtle}`, sm: 'none' },
            backgroundColor: t.bgCanvas,
            p: 1.75,
          }}
        >
          <Typography
            sx={{
              fontFamily: FONT_MONO,
              fontSize: '0.7rem',
              color: t.textMuted,
              mb: 1.25,
              px: 0.75,
            }}
          >
            Generated tree
          </Typography>
          <Stack spacing={0.35}>
            {activeStack.tree.map((entry) => {
              const trimmed = entry.trim();
              const indent = entry.search(/\S/);
              const isFolder = trimmed.endsWith('/');
              const isHighlighted = activeStack.sampleFile.endsWith(trimmed);
              return (
                <Box
                  key={entry}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.85,
                    pl: `${Math.min(indent, 4) * 6 + 6}px`,
                    pr: 1,
                    py: 0.45,
                    borderRadius: '6px',
                    backgroundColor: isHighlighted ? t.bgRaised : 'transparent',
                    color: isHighlighted ? t.textPrimary : t.textSecondary,
                  }}
                >
                  {isFolder ? (
                    <Folder size={13} strokeWidth={1.6} color={t.accentText} />
                  ) : (
                    <FileCode2
                      size={13}
                      strokeWidth={1.6}
                      color={isHighlighted ? t.accentText : t.textMuted}
                    />
                  )}
                  <Typography
                    sx={{
                      fontFamily: FONT_MONO,
                      fontSize: '0.75rem',
                      lineHeight: 1.35,
                      color: 'inherit',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {trimmed}
                  </Typography>
                </Box>
              );
            })}
          </Stack>
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: t.bgBase,
            minWidth: 0,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 2,
              py: 1,
              borderBottom: `1px solid ${t.borderSubtle}`,
              backgroundColor: t.bgSurface,
            }}
          >
            <Typography
              sx={{
                fontFamily: FONT_MONO,
                fontSize: '0.75rem',
                color: t.textPrimary,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {activeStack.sampleFile}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexShrink: 0, ml: 2 }}>
              <Typography
                sx={{
                  fontFamily: FONT_MONO,
                  fontSize: '0.72rem',
                  color: t.textMuted,
                }}
              >
                {activeStack.runtime}
              </Typography>
              <Box
                component="button"
                type="button"
                onClick={handleCopySnippet}
                aria-label={copied ? 'Copied code snippet' : `Copy ${activeStack.sampleFile} snippet`}
                sx={{
                  appearance: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.5,
                  px: 1,
                  py: 0.35,
                  borderRadius: '5px',
                  border: `1px solid ${copied ? t.accentBorder : t.borderSubtle}`,
                  backgroundColor: copied ? t.accentSubtle : t.bgRaised,
                  color: copied ? t.accentText : t.textSecondary,
                  fontFamily: FONT_MONO,
                  fontSize: '0.6875rem',
                  cursor: 'pointer',
                  transition: `background-color 140ms ${EASE_STANDARD}, border-color 140ms ${EASE_STANDARD}, color 140ms ${EASE_STANDARD}`,
                  '&:hover': {
                    color: t.textPrimary,
                    borderColor: t.borderDefault,
                  },
                }}
              >
                {copied ? <Check size={11} strokeWidth={2.2} /> : <Copy size={11} strokeWidth={1.7} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </Box>
            </Box>
          </Box>

          <Box
            component="pre"
            sx={{
              m: 0,
              p: 2,
              flexGrow: 1,
              overflowX: 'auto',
              fontFamily: FONT_MONO,
              fontSize: '0.73rem',
              lineHeight: 1.65,
            }}
          >
            {codeLines.map((line, i) => (
              <Box
                key={i}
                sx={{
                  display: 'flex',
                  gap: 2,
                }}
              >
                <Box
                  component="span"
                  className="tabular-nums"
                  sx={{
                    width: 22,
                    textAlign: 'right',
                    color: t.textMuted,
                    userSelect: 'none',
                    flexShrink: 0,
                  }}
                >
                  {i + 1}
                </Box>
                <Box component="span" sx={{ whiteSpace: 'pre' }}>
                  {tokenizeLine(line).map((tok, j) => (
                    <Box key={j} component="span" sx={{ color: tok.color }}>
                      {tok.text}
                    </Box>
                  ))}
                </Box>
              </Box>
            ))}
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1.5,
              px: 2,
              py: 1,
              borderTop: `1px solid ${t.borderSubtle}`,
              backgroundColor: t.bgCanvas,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: t.textSecondary }}>
              <Database size={13} strokeWidth={1.6} />
              <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', color: 'inherit' }}>
                {activeStack.orm}
              </Typography>
            </Box>
            <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', color: t.textMuted }}>
              MongoDB, PostgreSQL, MySQL
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
