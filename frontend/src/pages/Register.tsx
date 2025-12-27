import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Box, TextField, Button, Typography, Container, Paper, InputAdornment, IconButton, Alert, Grid, Fade, Slide } from '@mui/material';
import { Visibility, VisibilityOff, Email, Lock, Person, ArrowForward } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({ email: '', username: '', first_name: '', last_name: '', password: '', password2: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (formData.password !== formData.password2) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await register(formData);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.email?.[0] || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = { '& .MuiOutlinedInput-root': { borderRadius: 2, background: 'rgba(255,255,255,0.8)', transition: 'all 0.3s ease', '&:hover': { background: 'rgba(255,255,255,1)', transform: 'translateY(-2px)' }, '&.Mui-focused': { background: 'rgba(255,255,255,1)', transform: 'translateY(-2px)', boxShadow: '0 10px 30px rgba(240, 147, 251, 0.2)' } } };

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', py: 4 }}>
      <Container maxWidth="md">
        <Slide direction="down" in={true} timeout={800}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography variant="h3" sx={{ fontWeight: 800, color: 'white', mb: 1, textShadow: '0 4px 20px rgba(0,0,0,0.2)', letterSpacing: '-0.5px' }}>Join InternalMail</Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)', fontWeight: 300, fontSize: '1.1rem' }}>Create your account in seconds</Typography>
          </Box>
        </Slide>
        <Fade in={true} timeout={1200}>
          <Paper elevation={24} sx={{ p: 5, borderRadius: 4, background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(20px)', boxShadow: '0 30px 90px rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.3)' }}>
            {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}
            <form onSubmit={handleSubmit}>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}><TextField fullWidth label="First Name" name="first_name" value={formData.first_name} onChange={handleChange} required sx={inputStyle} InputProps={{ startAdornment: <InputAdornment position="start"><Person sx={{ color: '#667eea' }} /></InputAdornment> }} /></Grid>
                <Grid item xs={12} sm={6}><TextField fullWidth label="Last Name" name="last_name" value={formData.last_name} onChange={handleChange} required sx={inputStyle} InputProps={{ startAdornment: <InputAdornment position="start"><Person sx={{ color: '#667eea' }} /></InputAdornment> }} /></Grid>
                <Grid item xs={12}><TextField fullWidth label="Email" type="email" name="email" value={formData.email} onChange={handleChange} required sx={inputStyle} InputProps={{ startAdornment: <InputAdornment position="start"><Email sx={{ color: '#667eea' }} /></InputAdornment> }} /></Grid>
                <Grid item xs={12}><TextField fullWidth label="Username" name="username" value={formData.username} onChange={handleChange} required sx={inputStyle} InputProps={{ startAdornment: <InputAdornment position="start"><Person sx={{ color: '#667eea' }} /></InputAdornment> }} /></Grid>
                <Grid item xs={12} sm={6}><TextField fullWidth label="Password" type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleChange} required sx={inputStyle} InputProps={{ startAdornment: <InputAdornment position="start"><Lock sx={{ color: '#667eea' }} /></InputAdornment>, endAdornment: <InputAdornment position="end"><IconButton onClick={() => setShowPassword(!showPassword)} edge="end">{showPassword ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment> }} /></Grid>
                <Grid item xs={12} sm={6}><TextField fullWidth label="Confirm Password" type={showPassword ? 'text' : 'password'} name="password2" value={formData.password2} onChange={handleChange} required sx={inputStyle} InputProps={{ startAdornment: <InputAdornment position="start"><Lock sx={{ color: '#667eea' }} /></InputAdornment> }} /></Grid>
              </Grid>
              <Button type="submit" fullWidth variant="contained" disabled={loading} endIcon={<ArrowForward />} sx={{ mt: 4, py: 1.8, mb: 3, borderRadius: 2, fontSize: '1.1rem', fontWeight: 600, textTransform: 'none', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', boxShadow: '0 10px 30px rgba(240, 147, 251, 0.4)', transition: 'all 0.3s ease', '&:hover': { background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)', boxShadow: '0 15px 40px rgba(240, 147, 251, 0.5)', transform: 'translateY(-3px)' } }}>{loading ? 'Creating...' : 'Create Account'}</Button>
              <Box sx={{ textAlign: 'center' }}><Typography variant="body2" color="textSecondary">Already have an account? <Link to="/login" style={{ color: '#667eea', textDecoration: 'none', fontWeight: 600 }}>Sign in</Link></Typography></Box>
            </form>
          </Paper>
        </Fade>
      </Container>
    </Box>
  );
};

export default Register;
