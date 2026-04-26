const express = require('express');
const cors = require('cors');
const { spawn } = require('child_process');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Diabetes Prediction API is running' });
});

app.post('/api/predict', (req, res) => {
    const { glucose, bmi, age, bloodPressure, sleepingSchedule } = req.body;

    if (glucose == null || bmi == null || age == null || bloodPressure == null || sleepingSchedule == null) {
        return res.status(400).json({
            error: 'Missing required fields. Please provide: glucose, bmi, age, bloodPressure, sleepingSchedule'
        });
    }

    const inputData = JSON.stringify({
        Glucose: parseFloat(glucose),
        BMI: parseFloat(bmi),
        Age: parseFloat(age),
        BloodPressure: parseFloat(bloodPressure),
        SleepingSchedule: parseFloat(sleepingSchedule)
    });

    const scriptPath = path.join(__dirname, 'ml', 'predict.py');
    const pythonProcess = spawn('python', [scriptPath]);

    let result = '';
    let error = '';

    pythonProcess.stdin.write(inputData);
    pythonProcess.stdin.end();

    pythonProcess.stdout.on('data', (data) => {
        result += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
        error += data.toString();
    });

    pythonProcess.on('close', (code) => {
        if (code !== 0) {
            console.error('Python script error:', error);
            return res.status(500).json({
                error: 'Prediction failed',
                details: error || 'Unknown error occurred in Python script'
            });
        }

        try {
            const prediction = JSON.parse(result.trim());
            res.json(prediction);
        } catch (parseError) {
            console.error('Failed to parse prediction result:', result);
            res.status(500).json({
                error: 'Failed to parse prediction result',
                raw: result
            });
        }
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

