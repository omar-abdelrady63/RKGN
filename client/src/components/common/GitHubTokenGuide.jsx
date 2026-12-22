import { useState } from 'react';
import { Box, Typography, Collapse, Stack, useTheme } from '@mui/material';
import { ChevronDown, ChevronRight, ExternalLink, ShieldCheck } from 'lucide-react';
import { FONT_MONO, EASE_STANDARD } from '../../theme/tokens';

const CLASSIC_STEPS = [
  {
    text: 'Open GitHub Classic Tokens',
    link: { label: 'github.com/settings/tokens/new', href: 'https://github.com/settings/tokens/new' },
  },
  {
    text: 'Set Note (e.g. "RKGN Export") and pick an Expiration (e.g. 90 days).',
  },
  {
    text: 'Under Select scopes, check "repo" (private & public repos) — or "public_repo" if you only export public repos.',
  },
  {
    text: 'Click Generate token, copy the ghp_… value right away, and paste it in the token field.',
  },
];

const FINE_GRAINED_STEPS = [
  {
    text: 'Open GitHub Fine-grained Tokens',
    link: {
      label: 'github.com/settings/personal-access-tokens/new',
      href: 'https://github.com/settings/personal-access-tokens/new',
    },
  },
  {
    text: 'Name the token "RKGN Export" and pick an expiration date.',
  },
  {
    text: 'Under Repository access, select "All repositories" (required by GitHub to create new repos).',
  },
  {
    text: 'Under Repository permissions, set Administration → Read and write and Contents → Read and write (Metadata: Read-only is auto-selected).',
  },
  {
    text: 'Click Generate token, copy the github_pat_… value, and paste it in the token field.',
  },
];

export default function GitHubTokenGuide({ defaultOpen = true }) {
  const theme = useTheme();
  const t = theme.palette.rkgn;
  const [open, setOpen] = useState(defaultOpen);
  const [tab, setTab] = useState('classic');

  const steps = tab === 'classic' ? CLASSIC_STEPS : FINE_GRAINED_STEPS;

  return (
    <Box
      sx={{
        border: `1px solid ${t.borderDefault}`,
        backgroundColor: t.bgCanvas,
      }}
    >
      <Box
        component="button"
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        sx={{
          appearance: 'none',
          width: '100%',
          px: 2,
          py: 1.25,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          border: 'none',
          backgroundColor: 'transparent',
          color: t.textPrimary,
          fontFamily: 'inherit',
          fontSize: '0.82rem',
          fontWeight: 600,
          cursor: 'pointer',
          textAlign: 'left',
          transition: `background-color 140ms ${EASE_STANDARD}`,
          '&:hover': { backgroundColor: t.bgRaised },
        }}
      >
        <span>How to get a token &amp; required permissions</span>
        {open ? (
          <ChevronDown size={15} strokeWidth={1.8} color={t.textMuted} />
        ) : (
          <ChevronRight size={15} strokeWidth={1.8} color={t.textMuted} />
        )}
      </Box>

      <Collapse in={open} timeout={160}>
        <Box sx={{ borderTop: `1px solid ${t.borderSubtle}` }}>
          {/* Token Type Tablist */}
          <Box
            role="tablist"
            aria-label="GitHub token type"
            sx={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              borderBottom: `1px solid ${t.borderDefault}`,
              backgroundColor: t.bgBase,
            }}
          >
            {[
              { id: 'classic', label: 'Classic (Recommended)' },
              { id: 'fine', label: 'Fine-grained' },
            ].map((item) => {
              const active = tab === item.id;
              return (
                <Box
                  key={item.id}
                  component="button"
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(item.id)}
                  sx={{
                    appearance: 'none',
                    py: 1,
                    px: 1.25,
                    border: 'none',
                    borderBottom: active ? `2px solid ${t.accent}` : '2px solid transparent',
                    backgroundColor: active ? t.bgSurface : 'transparent',
                    color: active ? t.textPrimary : t.textSecondary,
                    fontFamily: FONT_MONO,
                    fontSize: '0.7rem',
                    fontWeight: active ? 600 : 400,
                    cursor: 'pointer',
                    transition: `color 140ms ${EASE_STANDARD}, background-color 140ms ${EASE_STANDARD}`,
                    '&:hover': { color: t.textPrimary },
                  }}
                >
                  {item.label}
                </Box>
              );
            })}
          </Box>

          {/* Steps */}
          <Stack component="ol" spacing={1.25} sx={{ m: 0, px: 2, py: 2, listStyle: 'none' }}>
            {steps.map((step, idx) => (
              <Box
                key={idx}
                component="li"
                sx={{
                  display: 'grid',
                  gridTemplateColumns: '20px minmax(0, 1fr)',
                  gap: 1.1,
                  alignItems: 'start',
                }}
              >
                <Typography
                  className="tabular-nums"
                  sx={{
                    fontFamily: FONT_MONO,
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    color: t.accentText,
                    lineHeight: 1.6,
                  }}
                >
                  {idx + 1}.
                </Typography>
                <Typography sx={{ fontSize: '0.8rem', color: t.textSecondary, lineHeight: 1.55 }}>
                  {step.text}
                  {step.link && (
                    <>
                      {': '}
                      <Box
                        component="a"
                        href={step.link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 0.4,
                          fontFamily: FONT_MONO,
                          fontSize: '0.72rem',
                          color: t.accentText,
                          textDecoration: 'underline',
                          textUnderlineOffset: '0.2em',
                        }}
                      >
                        <span>{step.link.label}</span>
                        <ExternalLink size={11} strokeWidth={1.8} />
                      </Box>
                    </>
                  )}
                </Typography>
              </Box>
            ))}
          </Stack>

          {/* Security Footer */}
          <Box
            sx={{
              px: 2,
              py: 1.25,
              borderTop: `1px solid ${t.borderSubtle}`,
              backgroundColor: t.bgBase,
              display: 'flex',
              alignItems: 'flex-start',
              gap: 1,
            }}
          >
            <ShieldCheck size={14} strokeWidth={1.7} color={t.positive} style={{ flexShrink: 0, marginTop: 2 }} />
            <Typography sx={{ fontSize: '0.74rem', color: t.textMuted, lineHeight: 1.45 }}>
              Tokens are encrypted with AES-256-GCM at rest and removable anytime in Settings. Local{' '}
              <code style={{ fontFamily: FONT_MONO }}>.env</code>, <code style={{ fontFamily: FONT_MONO }}>.pem</code>,{' '}
              <code style={{ fontFamily: FONT_MONO }}>.key</code>, and <code style={{ fontFamily: FONT_MONO }}>.p12</code>{' '}
              files are never pushed.
            </Typography>
          </Box>
        </Box>
      </Collapse>
    </Box>
  );
}
