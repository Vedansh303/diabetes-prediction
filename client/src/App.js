import React from 'react';
import { Box, Container, Typography } from '@mui/material';
import PredictionForm from './components/PredictionForm';
import './App.css';

function App() {
    return (
        <Box className="app-container">
            <div className="blob blob-1"></div>
            <div className="blob blob-2"></div>
            <div className="blob blob-3"></div>

            <Container maxWidth="sm" sx={{ position: 'relative', zIndex: 1, py: 4 }}>
                <Typography
                    variant="h3"
                    align="center"
                    className="title-gradient"
                    sx={{ mb: 1, fontWeight: 700 }}
                >
                    Diabetes Prediction
                </Typography>
                <Typography
                    variant="subtitle1"
                    align="center"
                    sx={{ mb: 4, color: 'rgba(255,255,255,0.85)', fontWeight: 300 }}
                >
                    Full Stack MERN + Python ML Demo
                </Typography>
                <PredictionForm />
            </Container>
        </Box>
    );
}

export default App;

