// src/pages/Register.tsx
import React, { useContext, useState } from 'react';
import { Box, Paper, Typography, TextField, Button, Link as MuiLink, Alert } from '@mui/material';
import { AuthContext } from '../context/AuthContext';


const Register: React.FC = () => {
  const { register } = useContext(AuthContext);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const form = e.currentTarget as HTMLFormElement;
    const data = new FormData(form);
    const firstName = (data.get('firstName') as string) || '';
    const lastName = (data.get('lastName') as string) || '';
    const email = (data.get('email') as string) || '';
    const password = (data.get('password') as string) || '';
    const confirmPassword = (data.get('confirmPassword') as string) || '';

    if (password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      await register({ firstName, lastName, email, password });
    } catch (err: any) {
      setError(err.message || 'Registration failed');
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
          YumGo Register
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
          <TextField fullWidth label="First Name" name="firstName" margin="normal" required />
          <TextField fullWidth label="Last Name" name="lastName" margin="normal" required />
          <TextField fullWidth label="Email" name="email" type="email" margin="normal" required />
          <TextField fullWidth label="Password" name="password" type="password" margin="normal" required />
          <TextField fullWidth label="Confirm Password" name="confirmPassword" type="password" margin="normal" required />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            color="primary"
            sx={{ mt: 3, mb: 2, textTransform: 'none' }}
          >
            Sign Up
          </Button>
          <Box sx={{ textAlign: "center" }}>
            <MuiLink href="/login" underline="hover">
              Already have an account? Sign In
            </MuiLink>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default Register;
