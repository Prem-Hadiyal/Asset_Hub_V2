import {
  Alert,
  Button,
  Typography,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

import AuthLayout from '../components/AuthLayout';

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Registration unavailable"
      subtitle="AssetHub administrator accounts are managed securely."
    >
      <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
        Public registration is currently closed. An administrator account
        already exists. Please contact your administrator if you need an account.
      </Alert>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        If you already have an AssetHub account, sign in using your registered
        email address and password.
      </Typography>

      <Button
        component={RouterLink}
        to="/login"
        fullWidth
        variant="contained"
        size="large"
        sx={{
          py: 1.4,
          fontSize: 15,
          fontWeight: 700,
          boxShadow: 'none',
          '&:hover': { boxShadow: 'none' },
        }}
      >
        Back to Sign In
      </Button>
    </AuthLayout>
  );
}
