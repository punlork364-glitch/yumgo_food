// src/pages/Login.tsx
import React, { useContext, useState } from 'react';
import { Box, Paper, Typography, TextField, Button, Link as MuiLink, Alert } from '@mui/material';
import { AuthContext } from '../context/AuthContext';


const Login: React.FC = () => {
  const { login } = useContext(AuthContext);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget as HTMLFormElement;
    const data = new FormData(form);
    const email = (data.get('email') as string) || '';
    const password = (data.get('password') as string) || '';
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Login failed');
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--color-primary)', // brand background
      }}
    >
      <Paper
        elevation={3}
        sx={{
          p: 4,
          width: { xs: '90%', sm: 400 },
          borderRadius: 'var(--border-radius)',
          boxShadow: 'var(--shadow-card)',
        }}
      >

<Typography variant="h4" component="h1" gutterBottom align="center">
          YumGo Login
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
          <TextField
            fullWidth
            label="Email"
            name="email"
            type="email"
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Password"
            name="password"
            type="password"
            margin="normal"
            required
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            color="primary"
            sx={{ mt: 3, mb: 2, textTransform: 'none' }}
          >
            Sign In
          </Button>
          <Box sx={{ textAlign: "center" }}>
            <MuiLink href="/register" underline="hover">
              Don’t have an account? Register
            </MuiLink>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default Login;
