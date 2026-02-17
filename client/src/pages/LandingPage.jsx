import { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { Box, Typography, Button, Container, Grid, Card, CardContent, AppBar, Toolbar, Chip, Stack } from '@mui/material';
import { styled } from '@mui/material/styles';
import CodeIcon from '@mui/icons-material/Code';
import SpeedIcon from '@mui/icons-material/Speed';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import SEO from '../components/SEO';

const PageWrapper = styled(Box)({
  backgroundColor: '#050505',
  minHeight: '100vh',
  color: '#ffffff',
  overflowX: 'hidden',
  backgroundImage: 'radial-gradient(circle at 50% 50%, #1a202c 0%, #000000 100%)',
});

const GlassCard = styled(Card)({
  background: 'rgba(255, 255, 255, 0.03)',
  backdropFilter: 'blur(16px)',
  border: '1px solid rgba(255, 255, 255, 0.08)',
  boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
  color: '#fff',
  height: '100%',
  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
  '&:hover': {
    transform: 'translateY(-5px)',
    boxShadow: '0 8px 40px rgba(0, 0, 0, 0.2)',
    background: 'rgba(255, 255, 255, 0.05)',
  },
});

const GradientText = styled(Typography)({
  background: 'linear-gradient(135deg, #00f260 0%, #0575E6 100%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  fontWeight: 800,
});

const TechChip = styled(Chip)({
  backgroundColor: 'rgba(255, 255, 255, 0.05)',
  color: '#fff',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  backdropFilter: 'blur(4px)',
  '&:hover': {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  }
});

export default function LandingPage() {
  const [introComplete, setIntroComplete] = useState(false);
  const [showNavbar, setShowNavbar] = useState(false);
  const navigate = useNavigate();
  const { isAuthenticated, loading } = useContext(AuthContext);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.3,
        delayChildren: 0.5
      }
    }
  };

  const itemVariants = {
    hidden: { y: 50, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 80, damping: 20 }
    }
  };

  const handleInteraction = () => {
    if (!introComplete) {
      console.log("Interaction detected, dismissing intro...");
      setIntroComplete(true);
    }
  };



  useEffect(() => {
    if (!introComplete) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('wheel', handleInteraction);
      window.addEventListener('touchmove', handleInteraction);
      window.addEventListener('click', handleInteraction);
      window.addEventListener('keydown', handleInteraction);
    } else {
      document.body.style.overflow = 'auto';
      setTimeout(() => setShowNavbar(true), 500);
    }

    return () => {
      window.removeEventListener('wheel', handleInteraction);
      window.removeEventListener('touchmove', handleInteraction);
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
      document.body.style.overflow = 'auto';
    };
  }, [introComplete]);

  return (
    <PageWrapper>
      <SEO
        title="Home"
        description="Architect your next big idea with RKGN. Generate production-ready backend projects in seconds."
        keywords="backend generator, express, nestjs, django, spring boot, laravel, mern stack"
      />

      {/* Cinematic Intro Overlay - DIRECT CONDITIONAL RENDERING */}
      {!introComplete && (
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100vh',
            zIndex: 9999,
            background: '#000',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '2rem',
            cursor: 'pointer',
          }}
          onClick={handleInteraction}
        >
          <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
          >
            <motion.div variants={itemVariants}>
              <Typography variant="overline" sx={{ letterSpacing: 6, color: 'rgba(255,255,255,0.6)', fontSize: '1rem', mb: 2 }}>
                WELCOME TO
              </Typography>
            </motion.div>

            <motion.div variants={itemVariants}>
              <GradientText variant="h1" align="center" sx={{ fontSize: { xs: '3rem', sm: '4rem', md: '6rem', lg: '8rem' }, mb: 2 }}>
                RKGN
              </GradientText>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Typography variant="h4" align="center" sx={{ color: 'rgba(255,255,255,0.9)', maxWidth: 800, fontWeight: 300, fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' }, px: 2 }}>
                Architect Your Next Big Idea
              </Typography>
            </motion.div>
            <motion.div variants={itemVariants}>
              <Typography variant="h6" align="center" sx={{ color: 'rgba(255,255,255,0.5)', maxWidth: 600, mt: 2, fontWeight: 300, fontSize: { xs: '1rem', sm: '1.25rem' }, px: 2 }}>
                Generate production-ready backend projects in seconds.
              </Typography>
            </motion.div>

            <motion.div variants={itemVariants} style={{ marginTop: '5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
              <Button
                variant="outlined"
                size="large"
                sx={{
                  color: '#fff',
                  borderColor: 'rgba(255,255,255,0.5)',
                  borderWidth: 2,
                  px: { xs: 4, sm: 6 },
                  py: 1.5,
                  fontSize: { xs: '1rem', sm: '1.1rem' },
                  borderRadius: '30px',
                  '&:hover': {
                    borderColor: '#fff',
                    background: 'rgba(255,255,255,0.1)',
                    borderWidth: 2
                  }
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleInteraction();
                  if (isAuthenticated && !loading) {
                    navigate('/dashboard');
                  }
                }}
              >
                ENTER SITE
              </Button>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', mt: 2, letterSpacing: 2 }}>
                CLICK TO ENTER
              </Typography>
            </motion.div>
          </motion.div>
        </Box>
      )}

      {/* Glass Navbar */}
      <AnimatePresence>
        {showNavbar && (
          <motion.div
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            style={{ position: 'sticky', top: 0, zIndex: 1100 }}
          >
            <AppBar position="static" color="transparent" elevation={0} sx={{
              backdropFilter: 'blur(20px)',
              background: 'rgba(0,0,0,0.5)',
              borderBottom: '1px solid rgba(255,255,255,0.05)'
            }}>
              <Toolbar>
                <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
                  RKGN
                </Typography>
                {isAuthenticated ? (
                  <Button variant="outlined" sx={{ ml: 2, borderColor: 'rgba(255,255,255,0.3)', color: '#fff' }} component={Link} to="/dashboard">
                    Dashboard
                  </Button>
                ) : (
                  <>
                    <Button color="inherit" component={Link} to="/login" sx={{ color: 'rgba(255,255,255,0.8)' }}>Login</Button>
                    <Button variant="outlined" sx={{ ml: 2, borderColor: 'rgba(255,255,255,0.3)', color: '#fff' }} component={Link} to="/signup">
                      Get Started
                    </Button>
                  </>
                )}
              </Toolbar>
            </AppBar>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <Container component="main" maxWidth="lg" sx={{ pt: { xs: 8, sm: 12, md: 15 }, pb: { xs: 6, md: 10 }, px: { xs: 2, sm: 3 } }}>

        {/* Hero Section */}
        <Box component="section" sx={{ textAlign: 'center', mb: 20 }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Typography variant="h2" gutterBottom fontWeight="700" sx={{ mb: 3, fontSize: { xs: '2rem', sm: '2.5rem', md: '3.75rem' } }}>
              The Ultimate <span style={{ color: '#0575E6' }}>Backend Architect</span>
            </Typography>
            <Typography variant="h5" sx={{ color: 'rgba(255,255,255,0.6)', maxWidth: '800px', mx: 'auto', mb: 6, lineHeight: 1.6, fontSize: { xs: '1.125rem', sm: '1.25rem', md: '1.5rem' }, px: { xs: 2, sm: 0 } }}>
              Stop wasting days on boilerplate. Generate clean, production-ready structures for your favorite backend frameworks instantly.
            </Typography>
            <Box>
              <Button
                variant="contained"
                size="large"
                sx={{
                  px: { xs: 4, sm: 6 },
                  py: 1.5,
                  fontSize: { xs: '1rem', sm: '1.1rem' },
                  background: 'linear-gradient(90deg, #00f260 0%, #0575E6 100%)',
                  borderRadius: '50px',
                  boxShadow: '0 0 20px rgba(5, 117, 230, 0.5)'
                }}
                component={Link}
                to={isAuthenticated ? "/dashboard" : "/signup"}
              >
                {isAuthenticated ? "Go to Dashboard" : "Start Building"}
              </Button>
            </Box>
          </motion.div>
        </Box>

        {/* Features */}
        <Box component="section" id="features" sx={{ mb: 20 }}>
          <Grid container spacing={4}>
            {[
              { icon: <SpeedIcon fontSize="large" sx={{ color: '#00f260' }} />, title: "Lightning Fast", desc: "Generate complete backend structures in under 60 seconds." },
              { icon: <CodeIcon fontSize="large" sx={{ color: '#0575E6' }} />, title: "Backend Specialists", desc: "Built specifically to architect robust server-side applications." },
              { icon: <AutoAwesomeIcon fontSize="large" sx={{ color: '#c471ed' }} />, title: "AI Powered", desc: "Intelligent AI that understands context to edit files precisely." }
            ].map((feature, index) => (
              <Grid item xs={12} md={4} key={index}>
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <GlassCard>
                    <CardContent sx={{ textAlign: 'center', py: 6, px: 4 }}>
                      <Box sx={{ mb: 3, p: 2, borderRadius: '50%', background: 'rgba(255,255,255,0.03)', display: 'inline-flex' }}>
                        {feature.icon}
                      </Box>
                      <Typography variant="h5" gutterBottom fontWeight="bold" sx={{ mb: 2 }}>
                        {feature.title}
                      </Typography>
                      <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.6)', lineHeight: 1.7 }}>
                        {feature.desc}
                      </Typography>
                    </CardContent>
                  </GlassCard>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Generators Section */}
        <Box component="section" sx={{ textAlign: 'center', mb: 20 }}>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Typography variant="overline" sx={{ color: '#00f260', letterSpacing: 3, fontWeight: 'bold' }}>
              POWERHOUSE
            </Typography>
            <Typography variant="h3" gutterBottom fontWeight="bold" sx={{ mt: 1, mb: 6 }}>
              Generates Everything You Need
            </Typography>

            <Stack direction="row" flexWrap="wrap" justifyContent="center" gap={2} sx={{ maxWidth: '900px', mx: 'auto', px: { xs: 2, sm: 0 } }}>
              {['Express', 'Nest.js', 'Django', 'Spring Boot', 'Laravel', 'ASP.NET'].map((tech) => (
                <TechChip
                  key={tech}
                  label={tech}
                  sx={{
                    fontSize: { xs: '1rem', sm: '1.2rem' },
                    py: { xs: 2, sm: 3 },
                    px: { xs: 1.5, sm: 2 },
                    borderRadius: '16px',
                    borderColor: 'rgba(5, 117, 230, 0.3)'
                  }}
                />
              ))}
            </Stack>
          </motion.div>
        </Box>

        {/* Built With Section (Subtle) */}
        <Box component="section" sx={{ textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.1)', pt: 10, pb: 5 }}>
          <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.4)', mb: 4 }}>
            Built with Modern Tech
          </Typography>
          <Stack direction="row" flexWrap="wrap" justifyContent="center" gap={1.5} sx={{ opacity: 0.7 }}>
            {['MERN Stack', 'MUI', 'Docker', 'Passport', 'ImageKit', 'Vite'].map((tech) => (
              <Chip
                key={tech}
                label={tech}
                variant="outlined"
                size="small"
                sx={{ color: 'rgba(255,255,255,0.5)', borderColor: 'rgba(255,255,255,0.1)' }}
              />
            ))}
          </Stack>
        </Box>

      </Container>

      {/* Footer */}
      <Box component="footer" sx={{ py: 4, textAlign: 'center', background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(10px)' }}>
        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.3)' }}>
          &copy; {new Date().getFullYear()} RKGN. Architect Generator.
        </Typography>
      </Box>
    </PageWrapper>
  );
}
