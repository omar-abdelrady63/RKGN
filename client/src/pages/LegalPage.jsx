import { useContext, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Box, Button, Container, Stack, Typography, useTheme } from '@mui/material';
import { Cookie } from 'lucide-react';
import AuthContext from '../context/AuthContext';
import CookieConsentContext from '../context/CookieConsentContext';
import SEO from '../components/SEO';
import { LEGAL_DOCUMENTS, LEGAL_LINKS } from '../data/legalDocuments';
import { EASE_STANDARD, FONT_MONO, RADIUS } from '../theme/tokens';

export default function LegalPage({ docKey }) {
  const doc = LEGAL_DOCUMENTS[docKey] || LEGAL_DOCUMENTS['terms-of-service'];
  const { isAuthenticated } = useContext(AuthContext);
  const { consent, hasDecision, openPreferences } = useContext(CookieConsentContext);
  const theme = useTheme();
  const t = theme.palette.rkgn;

  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [doc.key]);

  const consentLabel = !hasDecision
    ? 'Not yet chosen (optional analytics disabled)'
    : consent?.analytics
      ? 'Essential + analytics accepted'
      : 'Essential cookies only';

  const body = (
    <Box>
      <SEO
        title={doc.title}
        description={doc.seoDescription}
        url={`https://rkgn.vercel.app${doc.path}`}
      />

      {/* Document switcher */}
      <Box
        component="nav"
        aria-label="Legal documents"
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          borderBottom: `1px solid ${t.borderDefault}`,
          mb: 4,
          gap: { xs: 0, sm: 0.5 },
        }}
      >
        {LEGAL_LINKS.map((item) => {
          const active = item.key === doc.key;
          return (
            <Box
              key={item.key}
              component={Link}
              to={item.path}
              aria-current={active ? 'page' : undefined}
              sx={{
                position: 'relative',
                px: { xs: 1.5, sm: 2.25 },
                py: 1.4,
                fontFamily: FONT_MONO,
                fontSize: '0.74rem',
                fontWeight: active ? 600 : 400,
                letterSpacing: '0.02em',
                color: active ? t.textPrimary : t.textSecondary,
                textDecoration: 'none',
                transition: `color 140ms ${EASE_STANDARD}`,
                borderBottom: active ? `2px solid ${t.accent}` : '2px solid transparent',
                mb: '-1px',
                '&:hover': { color: t.textPrimary },
              }}
            >
              {item.label}
            </Box>
          );
        })}
      </Box>

      {/* Header plate */}
      <Box sx={{ pb: 3, mb: 4, borderBottom: `1px solid ${t.borderDefault}` }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          justifyContent="space-between"
          spacing={1}
          sx={{ mb: 1.25 }}
        >
          <Typography
            sx={{
              fontFamily: FONT_MONO,
              fontSize: '0.6875rem',
              fontWeight: 500,
              letterSpacing: '0.08em',
              color: t.textMuted,
            }}
          >
            {doc.eyebrow}
          </Typography>
          <Typography
            className="tabular-nums"
            sx={{
              fontFamily: FONT_MONO,
              fontSize: '0.6875rem',
              letterSpacing: '0.06em',
              color: t.textMuted,
            }}
          >
            LAST UPDATED {doc.lastUpdated}
          </Typography>
        </Stack>

        <Typography
          variant="h4"
          component="h1"
          sx={{
            fontSize: { xs: '1.75rem', md: '2.15rem' },
            fontWeight: 600,
            letterSpacing: '-0.025em',
            color: t.textPrimary,
            mb: 1.25,
          }}
        >
          {doc.title}
        </Typography>

        <Typography sx={{ fontSize: '0.94rem', lineHeight: 1.6, color: t.textSecondary, maxWidth: '68ch' }}>
          {doc.summary}
        </Typography>
      </Box>

      {/* 2-column content grid */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: '220px minmax(0, 1fr)' },
          gap: { xs: 3, lg: 4 },
          alignItems: 'start',
        }}
      >
        {/* Sticky section index */}
        <Box
          component="nav"
          aria-label="Document sections"
          sx={{
            position: { lg: 'sticky' },
            top: { lg: 76 },
            border: `1px solid ${t.borderSubtle}`,
            backgroundColor: t.bgCanvas,
            p: 2,
          }}
        >
          <Typography
            sx={{
              fontFamily: FONT_MONO,
              fontSize: '0.67rem',
              fontWeight: 500,
              letterSpacing: '0.08em',
              color: t.textMuted,
              mb: 1.25,
            }}
          >
            CONTENTS
          </Typography>
          <Stack spacing={0.25}>
            {doc.sections.map((section, idx) => (
              <Box
                key={section.id}
                component="a"
                href={`#${section.id}`}
                sx={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 1.1,
                  py: 0.6,
                  fontSize: '0.8rem',
                  color: t.textSecondary,
                  textDecoration: 'none',
                  transition: `color 140ms ${EASE_STANDARD}`,
                  '&:hover': { color: t.textPrimary },
                }}
              >
                <Box
                  component="span"
                  className="tabular-nums"
                  sx={{ fontFamily: FONT_MONO, fontSize: '0.68rem', color: t.textMuted, flexShrink: 0 }}
                >
                  {String(idx + 1).padStart(2, '0')}
                </Box>
                <span>{section.title}</span>
              </Box>
            ))}
          </Stack>
        </Box>

        {/* Document surface */}
        <Box
          sx={{
            border: `1px solid ${t.borderDefault}`,
            backgroundColor: t.bgSurface,
          }}
        >
          {doc.sections.map((section, idx) => (
            <Box
              key={section.id}
              component="section"
              id={section.id}
              sx={{
                p: { xs: 2.5, sm: 3.5 },
                borderBottom: idx < doc.sections.length - 1 ? `1px solid ${t.borderSubtle}` : 'none',
                scrollMarginTop: '72px',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.25, mb: 1.5 }}>
                <Typography
                  className="tabular-nums"
                  sx={{
                    fontFamily: FONT_MONO,
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    color: t.accentText,
                    flexShrink: 0,
                  }}
                >
                  {String(idx + 1).padStart(2, '0')}
                </Typography>
                <Typography
                  variant="h6"
                  component="h2"
                  sx={{
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    letterSpacing: '-0.015em',
                    color: t.textPrimary,
                  }}
                >
                  {section.title}
                </Typography>
              </Box>

              <Stack spacing={1.25} sx={{ maxWidth: '68ch' }}>
                {section.paragraphs.map((paragraph, pIdx) => (
                  <Typography key={pIdx} sx={{ fontSize: '0.89rem', lineHeight: 1.65, color: t.textSecondary }}>
                    {paragraph}
                  </Typography>
                ))}
              </Stack>

              {section.bullets && (
                <Box
                  component="ul"
                  sx={{
                    mt: 1.5,
                    mb: 0,
                    pl: 2.5,
                    maxWidth: '68ch',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 0.75,
                    color: t.textSecondary,
                    fontSize: '0.87rem',
                    lineHeight: 1.6,
                  }}
                >
                  {section.bullets.map((bullet, bIdx) => (
                    <li key={bIdx}>{bullet}</li>
                  ))}
                </Box>
              )}

              {section.table && (
                <Box
                  sx={{
                    mt: 2.25,
                    overflowX: 'auto',
                    border: `1px solid ${t.borderDefault}`,
                    backgroundColor: t.bgBase,
                  }}
                >
                  <Box
                    component="table"
                    sx={{
                      width: '100%',
                      minWidth: 560,
                      borderCollapse: 'collapse',
                      textAlign: 'left',
                    }}
                  >
                    <Box component="thead" sx={{ backgroundColor: t.bgCanvas }}>
                      <Box component="tr" sx={{ borderBottom: `1px solid ${t.borderDefault}` }}>
                        {section.table.headers.map((header) => (
                          <Box
                            key={header}
                            component="th"
                            sx={{
                              px: 2,
                              py: 1.15,
                              fontFamily: FONT_MONO,
                              fontSize: '0.67rem',
                              fontWeight: 500,
                              letterSpacing: '0.07em',
                              color: t.textMuted,
                              textTransform: 'uppercase',
                            }}
                          >
                            {header}
                          </Box>
                        ))}
                      </Box>
                    </Box>
                    <Box component="tbody">
                      {section.table.rows.map((row, rIdx) => (
                        <Box
                          key={rIdx}
                          component="tr"
                          sx={{
                            borderBottom:
                              rIdx < section.table.rows.length - 1 ? `1px solid ${t.borderSubtle}` : 'none',
                          }}
                        >
                          {row.map((cell, cIdx) => (
                            <Box
                              key={cIdx}
                              component="td"
                              sx={{
                                px: 2,
                                py: 1.4,
                                fontSize: cIdx === 0 ? '0.78rem' : '0.82rem',
                                fontFamily: cIdx === 0 ? FONT_MONO : 'inherit',
                                color: cIdx === 0 ? t.textPrimary : t.textSecondary,
                                verticalAlign: 'top',
                                lineHeight: 1.5,
                              }}
                            >
                              {cell}
                            </Box>
                          ))}
                        </Box>
                      ))}
                    </Box>
                  </Box>
                </Box>
              )}

              {section.showCookieControls && (
                <Box
                  sx={{
                    mt: 2.25,
                    p: 2,
                    border: `1px solid ${t.borderDefault}`,
                    borderLeft: `2px solid ${t.accent}`,
                    borderRadius: `${RADIUS.sm}px`,
                    backgroundColor: t.bgBase,
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    justifyContent: 'space-between',
                    gap: 2,
                  }}
                >
                  <Box>
                    <Typography
                      sx={{
                        fontFamily: FONT_MONO,
                        fontSize: '0.67rem',
                        letterSpacing: '0.07em',
                        color: t.textMuted,
                        mb: 0.35,
                      }}
                    >
                      CURRENT CONSENT STATUS
                    </Typography>
                    <Typography sx={{ fontSize: '0.86rem', fontWeight: 500, color: t.textPrimary }}>
                      {consentLabel}
                    </Typography>
                  </Box>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<Cookie size={14} strokeWidth={1.7} />}
                    onClick={openPreferences}
                  >
                    Manage cookie preferences
                  </Button>
                </Box>
              )}
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );

  return isAuthenticated ? (
    body
  ) : (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      {body}
    </Container>
  );
}
