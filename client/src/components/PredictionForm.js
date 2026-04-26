import React, { useState } from 'react';
import {
    Card,
    CardContent,
    TextField,
    Button,
    Typography,
    Box,
    LinearProgress,
    Fade,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Chip,
    Alert,
    Divider,
    Tooltip,
    IconButton
} from '@mui/material';
import {
    MonitorHeart,
    Bloodtype,
    FitnessCenter,
    CalendarMonth,
    Hotel,
    Info,
    Refresh
} from '@mui/icons-material';

function PredictionForm() {
    const [formData, setFormData] = useState({
        glucose: '',
        bloodPressure: '',
        bmi: '',
        age: '',
        sleepingSchedule: ''
    });
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setError(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const response = await fetch('http://localhost:5000/api/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Prediction failed');
            }

            setResult(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setFormData({ glucose: '', bloodPressure: '', bmi: '', age: '', sleepingSchedule: '' });
        setResult(null);
        setError(null);
    };

    const getRiskColor = (riskLevel) => {
        if (riskLevel?.includes('High')) return 'risk-high';
        if (riskLevel?.includes('Moderate')) return 'risk-moderate';
        return 'risk-low';
    };

    return (
        <Card className="glass-card">
            <CardContent sx={{ p: 4 }}>
                <form onSubmit={handleSubmit}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        {/* Glucose */}
                        <TextField
                            className="glass-input"
                            label="Glucose Level (mg/dL)"
                            name="glucose"
                            type="number"
                            value={formData.glucose}
                            onChange={handleChange}
                            required
                            fullWidth
                            InputProps={{
                                startAdornment: <Bloodtype sx={{ mr: 1, color: 'rgba(255,255,255,0.7)' }} />
                            }}
                            placeholder="e.g., 120"
                        />

                        {/* Blood Pressure */}
                        <TextField
                            className="glass-input"
                            label="Blood Pressure (mm Hg)"
                            name="bloodPressure"
                            type="number"
                            value={formData.bloodPressure}
                            onChange={handleChange}
                            required
                            fullWidth
                            InputProps={{
                                startAdornment: <MonitorHeart sx={{ mr: 1, color: 'rgba(255,255,255,0.7)' }} />
                            }}
                            placeholder="e.g., 80"
                        />

                        {/* BMI */}
                        <TextField
                            className="glass-input"
                            label="BMI (kg/m²)"
                            name="bmi"
                            type="number"
                            step="0.1"
                            value={formData.bmi}
                            onChange={handleChange}
                            required
                            fullWidth
                            InputProps={{
                                startAdornment: <FitnessCenter sx={{ mr: 1, color: 'rgba(255,255,255,0.7)' }} />
                            }}
                            placeholder="e.g., 28.5"
                        />

                        {/* Age */}
                        <TextField
                            className="glass-input"
                            label="Age (years)"
                            name="age"
                            type="number"
                            value={formData.age}
                            onChange={handleChange}
                            required
                            fullWidth
                            InputProps={{
                                startAdornment: <CalendarMonth sx={{ mr: 1, color: 'rgba(255,255,255,0.7)' }} />
                            }}
                            placeholder="e.g., 35"
                        />

                        {/* Sleeping Schedule */}
                        <FormControl className="glass-input" fullWidth required>
                            <InputLabel sx={{ color: 'rgba(255,255,255,0.8)' }}>Sleeping Schedule</InputLabel>
                            <Select
                                name="sleepingSchedule"
                                value={formData.sleepingSchedule}
                                onChange={handleChange}
                                label="Sleeping Schedule"
                                sx={{ color: 'white' }}
                                startAdornment={<Hotel sx={{ mr: 1, color: 'rgba(255,255,255,0.7)' }} />}
                            >
                                <MenuItem value={0}>Irregular ({'<'} 5 hours or varying)</MenuItem>
                                <MenuItem value={1}>Regular (6-8 hours, consistent)</MenuItem>
                                <MenuItem value={2}>Excessive ({'>'} 9 hours regularly)</MenuItem>
                            </Select>
                        </FormControl>

                        {/* Error */}
                        {error && (
                            <Fade in>
                                <Alert severity="error" sx={{ bgcolor: 'rgba(211, 47, 47, 0.2)', color: '#ffcccc' }}>
                                    {error}
                                </Alert>
                            </Fade>
                        )}

                        {/* Buttons */}
                        <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                            <Button
                                type="submit"
                                variant="contained"
                                className="gradient-btn"
                                fullWidth
                                disabled={loading}
                            >
                                {loading ? 'Analyzing...' : 'Predict'}
                            </Button>
                            <Tooltip title="Reset Form">
                                <IconButton onClick={handleReset} sx={{ color: 'white' }}>
                                    <Refresh />
                                </IconButton>
                            </Tooltip>
                        </Box>

                        {loading && (
                            <LinearProgress
                                sx={{
                                    borderRadius: 2,
                                    bgcolor: 'rgba(255,255,255,0.1)',
                                    '& .MuiLinearProgress-bar': { bgcolor: '#667eea' }
                                }}
                            />
                        )}
                    </Box>
                </form>

                {/* Results */}
                {result && (
                    <Fade in timeout={500}>
                        <Box className="result-card" sx={{ mt: 3 }}>
                            <Divider sx={{ borderColor: 'rgba(255,255,255,0.2)', mb: 2 }} />

                            <Typography variant="h5" sx={{ fontWeight: 600, color: 'white', mb: 2 }}>
                                Prediction Result
                            </Typography>

                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                <Typography variant="h6" sx={{ color: 'white' }}>
                                    Status:
                                </Typography>
                                <Chip
                                    label={result.prediction_label}
                                    sx={{
                                        bgcolor: result.prediction === 1 ? 'rgba(248, 113, 113, 0.3)' : 'rgba(74, 222, 128, 0.3)',
                                        color: result.prediction === 1 ? '#fca5a5' : '#86efac',
                                        fontWeight: 600,
                                        border: `1px solid ${result.prediction === 1 ? 'rgba(248, 113, 113, 0.5)' : 'rgba(74, 222, 128, 0.5)'}`,
                                    }}
                                />
                            </Box>

                            <Box sx={{ mb: 2 }}>
                                <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                                    Risk Level: <strong className={getRiskColor(result.risk_level)}>{result.risk_level}</strong>
                                </Typography>
                                {result.confidence && (
                                    <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mt: 0.5 }}>
                                        Confidence: {(result.confidence * 100).toFixed(2)}%
                                    </Typography>
                                )}
                            </Box>

                            {result.probability && (
                                <Box sx={{ mb: 2 }}>
                                    <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.8)', mb: 1 }}>
                                        Probability Breakdown:
                                    </Typography>
                                    <Box sx={{ display: 'flex', gap: 2 }}>
                                        <Box sx={{ flex: 1 }}>
                                            <Typography variant="caption" sx={{ color: '#86efac' }}>
                                                No Diabetes
                                            </Typography>
                                            <LinearProgress
                                                variant="determinate"
                                                value={result.probability.no_diabetes * 100}
                                                sx={{
                                                    bgcolor: 'rgba(255,255,255,0.1)',
                                                    '& .MuiLinearProgress-bar': { bgcolor: '#4ade80' },
                                                    borderRadius: 2,
                                                    height: 8
                                                }}
                                            />
                                            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                                                {(result.probability.no_diabetes * 100).toFixed(1)}%
                                            </Typography>
                                        </Box>
                                        <Box sx={{ flex: 1 }}>
                                            <Typography variant="caption" sx={{ color: '#fca5a5' }}>
                                                Diabetes
                                            </Typography>
                                            <LinearProgress
                                                variant="determinate"
                                                value={result.probability.diabetes * 100}
                                                sx={{
                                                    bgcolor: 'rgba(255,255,255,0.1)',
                                                    '& .MuiLinearProgress-bar': { bgcolor: '#f87171' },
                                                    borderRadius: 2,
                                                    height: 8
                                                }}
                                            />
                                            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                                                {(result.probability.diabetes * 100).toFixed(1)}%
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Box>
                            )}

                            <Box sx={{ bgcolor: 'rgba(0,0,0,0.2)', borderRadius: 2, p: 2, mt: 1 }}>
                                <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.9)', mb: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <Info fontSize="small" /> Input Summary
                                </Typography>
                                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
                                    {Object.entries(result.input_features).map(([key, value]) => (
                                        <Typography key={key} variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                                            {key}: <strong style={{ color: 'white' }}>{value}</strong>
                                        </Typography>
                                    ))}
                                </Box>
                            </Box>
                        </Box>
                    </Fade>
                )}
            </CardContent>
        </Card>
    );
}

export default PredictionForm;

