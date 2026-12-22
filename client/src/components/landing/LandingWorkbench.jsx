import { useState, useRef, useEffect, useMemo } from 'react';
import { Box, Typography, Stack, useTheme } from '@mui/material';
import { Folder, FileCode2, Check, Copy } from 'lucide-react';
import { STACK_CATALOG, DATABASE_CATALOG } from '../../data/stacks';
import { FONT_MONO, EASE_STANDARD, getStackColor } from '../../theme/tokens';

const KEYWORDS =
  /\b(const|let|var|return|require|module|exports|import|from|export|class|constructor|private|readonly|public|namespace|use|protected|package|def|new|true|false|int|string|bool|void)\b/g;

function tokenizeLine(line, tokens) {
  const trimmed = line.trim();
  if (trimmed.startsWith('//') || trimmed.startsWith('#')) {
    return [{ text: line, color: tokens.textMuted }];
  }

  const parts = [];
  let lastIndex = 0;
  KEYWORDS.lastIndex = 0;
  let match;

  while ((match = KEYWORDS.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: line.slice(lastIndex, match.index), color: tokens.textPrimary });
    }
    parts.push({ text: match[0], color: tokens.info });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < line.length) {
    parts.push({ text: line.slice(lastIndex), color: tokens.textPrimary });
  }

  return parts.length ? parts : [{ text: line || ' ', color: tokens.textPrimary }];
}

const isCrudTreeEntry = (entry) => /controller|route|view|serializer/i.test(entry);

export default function LandingWorkbench({ activeFramework, onSelectFramework }) {
  const theme = useTheme();
  const t = theme.palette.rkgn;
  const mode = theme.palette.mode;

  const [internalFramework, setInternalFramework] = useState(STACK_CATALOG[0].framework);
  const [selectedDb, setSelectedDb] = useState(DATABASE_CATALOG[0].id);
  const [crudEnabled, setCrudEnabled] = useState(true);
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
  const activeDb = DATABASE_CATALOG.find((d) => d.id === selectedDb) || DATABASE_CATALOG[0];
  const activeColor = getStackColor(activeStack.framework, mode);

  const visibleTree = useMemo(() => {
    if (crudEnabled) return activeStack.tree;
    return activeStack.tree.filter((entry) => !isCrudTreeEntry(entry));
  }, [activeStack, crudEnabled]);

  const codeLines = useMemo(() => activeStack.snippet.split('\n'), [activeStack.snippet]);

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
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <Box
      id="workbench"
      sx={{
        width: '100%',
        minWidth: 0,
        scrollMarginTop: '72px',
        border: `1px solid ${t.borderDefault}`,
        backgroundColor: t.bgSurface,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Instrument Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.5,
          px: 2,
          py: 1.25,
          borderBottom: `1px solid ${t.borderDefault}`,
          backgroundColor: t.bgCanvas,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
          <Box sx={{ width: '2px', height: 14, backgroundColor: activeColor, flexShrink: 0 }} />
          <Typography
            sx={{
              fontFamily: FONT_MONO,
              fontSize: '0.75rem',
              fontWeight: 500,
              color: t.textPrimary,
              whiteSpace: 'nowrap',
            }}
          >
            rkgn-specimen
          </Typography>
          <Typography
            component="span"
            sx={{
              fontFamily: FONT_MONO,
              fontSize: '0.72rem',
              color: t.textMuted,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            / {activeStack.sampleFile}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            component="button"
            type="button"
            aria-pressed={crudEnabled}
            onClick={() => setCrudEnabled((prev) => !prev)}
            sx={{
              appearance: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.75,
              px: 1.1,
              py: 0.45,
              borderRadius: '2px',
              border: `1px ${crudEnabled ? 'solid' : 'dashed'} ${crudEnabled ? t.positive : t.borderStrong}`,
              backgroundColor: crudEnabled ? t.positiveSubtle : 'transparent',
              color: crudEnabled ? t.positive : t.textSecondary,
              fontFamily: FONT_MONO,
              fontSize: '0.6875rem',
              fontWeight: 500,
              cursor: 'pointer',
              transition: `border-color 140ms ${EASE_STANDARD}, color 140ms ${EASE_STANDARD}`,
            }}
          >
            <Box
              sx={{
                width: 6,
                height: '1px',
                borderTop: `2px ${crudEnabled ? 'solid' : 'dashed'} currentColor`,
              }}
            />
            <span>{crudEnabled ? 'CRUD ON' : 'SCHEMA ONLY'}</span>
          </Box>

          <Box
            component="button"
            type="button"
            onClick={handleCopySnippet}
            aria-label={copied ? 'Copied snippet' : 'Copy snippet'}
            sx={{
              appearance: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.6,
              px: 1,
              py: 0.45,
              borderRadius: '2px',
              border: `1px solid ${t.borderSubtle}`,
              backgroundColor: 'transparent',
              color: copied ? t.positive : t.textSecondary,
              fontFamily: FONT_MONO,
              fontSize: '0.6875rem',
              cursor: 'pointer',
              transition: `border-color 140ms ${EASE_STANDARD}, color 140ms ${EASE_STANDARD}`,
              '&:hover': { borderColor: t.borderStrong, color: t.textPrimary },
            }}
          >
            {copied ? <Check size={12} strokeWidth={2.2} /> : <Copy size={12} strokeWidth={1.7} />}
            <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
          </Box>
        </Box>
      </Box>

      {/* Framework Emission Rail */}
      <Box
        role="tablist"
        aria-label="Backend frameworks"
        sx={{
          display: 'flex',
          overflowX: 'auto',
          borderBottom: `1px solid ${t.borderDefault}`,
          backgroundColor: t.bgBase,
        }}
      >
        {STACK_CATALOG.map((stack, index) => {
          const isActive = stack.framework === activeStack.framework;
          const lineColor = getStackColor(stack.framework, mode);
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
              aria-selected={isActive}
              aria-controls="workbench-tabpanel"
              tabIndex={isActive ? 0 : -1}
              onClick={() => setSelectedKey(stack.framework)}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
              sx={{
                appearance: 'none',
                position: 'relative',
                flex: '1 0 auto',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 0.75,
                px: 1.75,
                py: 1.25,
                border: 'none',
                borderRight: `1px solid ${t.borderSubtle}`,
                backgroundColor: isActive ? t.bgSurface : 'transparent',
                color: isActive ? t.textPrimary : t.textSecondary,
                fontFamily: FONT_MONO,
                fontSize: '0.73rem',
                fontWeight: isActive ? 600 : 400,
                whiteSpace: 'nowrap',
                cursor: 'pointer',
                transition: `background-color 140ms ${EASE_STANDARD}, color 140ms ${EASE_STANDARD}`,
                '&:hover': {
                  backgroundColor: isActive ? t.bgSurface : t.bgRaised,
                  color: t.textPrimary,
                },
                ...(isActive
                  ? {
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: 0,
                        height: '2px',
                        backgroundColor: lineColor,
                      },
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: '4px',
                        height: '1px',
                        backgroundColor: lineColor,
                      },
                    }
                  : {
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        left: '35%',
                        right: '35%',
                        bottom: 0,
                        height: '1px',
                        backgroundColor: lineColor,
                        opacity: 0.45,
                      },
                    }),
              }}
            >
              <span>{stack.frameworkLabel}</span>
              <Box component="span" sx={{ color: t.textMuted, fontSize: '0.67rem' }}>
                {stack.ext}
              </Box>
            </Box>
          );
        })}
      </Box>

      {/* Main Split Specimen */}
      <Box
        id="workbench-tabpanel"
        role="tabpanel"
        aria-labelledby={`workbench-tab-${activeStack.framework}`}
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'minmax(216px, 34%) minmax(0, 66%)' },
          minHeight: { xs: 'auto', md: 356 },
        }}
      >
        {/* Left File Tree + DB Selector */}
        <Box
          sx={{
            borderRight: { xs: 'none', md: `1px solid ${t.borderSubtle}` },
            borderBottom: { xs: `1px solid ${t.borderSubtle}`, md: 'none' },
            backgroundColor: t.bgCanvas,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <Box sx={{ p: 1.75 }}>
            <Typography
              sx={{
                fontFamily: FONT_MONO,
                fontSize: '0.68rem',
                letterSpacing: '0.07em',
                color: t.textMuted,
                mb: 1.25,
              }}
            >
              GENERATED TREE ({visibleTree.length})
            </Typography>
            <Stack spacing={0.55}>
              {visibleTree.map((entry) => {
                const isFolder = entry.trim().endsWith('/');
                const indent = entry.match(/^\s*/)[0].length;
                const label = entry.trim();
                const isSample = activeStack.sampleFile.endsWith(label);
                return (
                  <Box
                    key={entry}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.75,
                      pl: `${indent * 6 + (isSample ? 6 : 0)}px`,
                      py: 0.25,
                      borderLeft: isSample ? `2px solid ${activeColor}` : '2px solid transparent',
                      color: isSample ? t.textPrimary : isFolder ? t.textSecondary : t.textMuted,
                      fontFamily: FONT_MONO,
                      fontSize: '0.73rem',
                      lineHeight: 1.35,
                    }}
                  >
                    {isFolder ? (
                      <Folder size={12} strokeWidth={1.6} />
                    ) : (
                      <FileCode2 size={12} strokeWidth={1.6} />
                    )}
                    <Box
                      component="span"
                      sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        fontWeight: isSample ? 500 : 400,
                      }}
                    >
                      {label}
                    </Box>
                  </Box>
                );
              })}
            </Stack>
          </Box>

          <Box
            sx={{
              px: 1.75,
              py: 1.25,
              borderTop: `1px solid ${t.borderSubtle}`,
              backgroundColor: t.bgBase,
            }}
          >
            <Typography
              sx={{
                fontFamily: FONT_MONO,
                fontSize: '0.67rem',
                letterSpacing: '0.07em',
                color: t.textMuted,
                mb: 0.9,
              }}
            >
              DATABASE DRIVER
            </Typography>
            <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
              {DATABASE_CATALOG.map((db) => {
                const active = db.id === selectedDb;
                return (
                  <Box
                    key={db.id}
                    component="button"
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedDb(db.id)}
                    sx={{
                      appearance: 'none',
                      px: 1,
                      py: 0.4,
                      borderRadius: '2px',
                      border: `1px solid ${active ? t.accent : t.borderDefault}`,
                      backgroundColor: active ? t.accentSubtle : 'transparent',
                      color: active ? t.accentText : t.textSecondary,
                      fontFamily: FONT_MONO,
                      fontSize: '0.68rem',
                      fontWeight: active ? 600 : 400,
                      cursor: 'pointer',
                      transition: `border-color 140ms ${EASE_STANDARD}, color 140ms ${EASE_STANDARD}`,
                      '&:hover': { borderColor: active ? t.accent : t.borderStrong, color: t.textPrimary },
                    }}
                  >
                    {db.label}
                  </Box>
                );
              })}
            </Box>
          </Box>
        </Box>

        {/* Right Code Specimen */}
        <Box
          sx={{
            backgroundColor: t.bgSurface,
            overflowX: 'auto',
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <Box component="pre" sx={{ m: 0, fontFamily: FONT_MONO, fontSize: '0.72rem', lineHeight: 1.72 }}>
            {codeLines.map((line, i) => (
              <Box key={i} sx={{ display: 'flex', gap: 2 }}>
                <Box
                  component="span"
                  aria-hidden="true"
                  className="tabular-nums"
                  sx={{
                    width: 22,
                    textAlign: 'right',
                    userSelect: 'none',
                    color: t.textMuted,
                    flexShrink: 0,
                    opacity: 0.72,
                  }}
                >
                  {i + 1}
                </Box>
                <Box component="code" sx={{ whiteSpace: 'pre' }}>
                  {tokenizeLine(line, t).map((token, idx) => (
                    <span key={idx} style={{ color: token.color }}>
                      {token.text}
                    </span>
                  ))}
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      {/* Bottom Calibrated Telemetry Strip */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.5,
          px: 2,
          py: 1,
          borderTop: `1px solid ${t.borderDefault}`,
          backgroundColor: t.bgCanvas,
          fontFamily: FONT_MONO,
          fontSize: '0.7rem',
          color: t.textMuted,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <span>{activeStack.runtime}</span>
          <span>{activeStack.orm}</span>
          <Box component="span" sx={{ color: t.textSecondary }}>
            {activeDb.label} :{activeDb.port}
          </Box>
        </Box>
        <Box sx={{ color: crudEnabled ? t.positive : t.textSecondary }}>
          {crudEnabled ? 'Routes + controllers wired' : 'Model schema only'}
        </Box>
      </Box>
    </Box>
  );
}
