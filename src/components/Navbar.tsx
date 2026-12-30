import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';

import GitHubIcon from '@mui/icons-material/GitHub';
import ChatIcon from '@mui/icons-material/Chat';
import BedtimeIcon from '@mui/icons-material/Bedtime';
import LightModeIcon from '@mui/icons-material/LightMode';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

interface NavbarProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onUploadClick: () => void;
  hasFile: boolean;
}

export default function Navbar({ darkMode, onToggleDarkMode, onUploadClick, hasFile }: NavbarProps) {
  return (
    <Box>
      <AppBar 
        position="static" 
        elevation={0}
        sx={{ 
          borderBottom: 1,
          borderColor: 'divider'
        }}
      >
        <Toolbar sx={{ minHeight: { xs: 56, sm: 64 }, flexWrap: 'wrap', py: 0.5, gap: 1 }}>
            <Box 
              component="a" 
              href="/"
              aria-label="Just the Comments home"
              sx={{ 
                display: 'flex', 
                alignItems: 'center',
                textDecoration: 'none',
                color: 'inherit',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <ChatIcon sx={{ mr: 1, fontSize: 28 }} />
              {!hasFile && (
                <Typography variant="h6">
                  Just the Comments
                </Typography>
              )}
            </Box>
          {hasFile && (
              <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, minWidth: 0, flex: { xs: '1 1 100%', md: '1 1 260px' }, order: { xs: 1, md: 0 } }}>
                <Button
                  variant="outlined"
                  startIcon={<CloudUploadIcon />}
                  onClick={onUploadClick}
                  title="Upload a PDF or drag and drop anywhere. Your files never leave your browser."
                  size="small"
                  sx={{ 
                    flexShrink: 0,
                    color: 'white',
                    borderColor: 'white',
                    textTransform: 'none',
                    '&:hover': {
                      borderColor: 'white',
                      backgroundColor: 'rgba(255, 255, 255, 0.1)'
                    }
                  }}
                >
                  Upload new PDF
                </Button>
                <Typography variant="body2" sx={{ opacity: 0.7 }}>
                  (or drag &amp; drop anywhere)
                </Typography>
              </Box>
          )}
          <Box sx={{ display: 'flex', alignItems: 'center', flexShrink: 0, ml: 'auto' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
            <Box component="span" sx={{ mr: 0.5 }}>🔒</Box>
            <Box
              component="a"
              href="https://github.com/fd-labs/just-the-comments?tab=readme-ov-file#-privacy--security"
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                color: 'inherit',
                textDecoration: 'none',
                fontSize: '0.875rem',
                '&:hover': { textDecoration: 'underline' }
              }}
            >
              100% private (browser-only)
            </Box>
          </Box>
          <IconButton
            color="inherit"
            onClick={onToggleDarkMode}
            aria-label="Toggle dark mode"
            sx={{ mr: 1 }}
          >
            {darkMode ? <LightModeIcon /> : <BedtimeIcon />}
          </IconButton>
          <IconButton
            color="inherit"
            component="a"
            href="https://github.com/fd-labs/just-the-comments"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View source on GitHub"
            sx={{ mr: 1 }}
          >
            <GitHubIcon />
          </IconButton>
          </Box>
        </Toolbar>
      </AppBar>
    </Box>
  );
}
