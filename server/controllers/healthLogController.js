import { v4 as uuidv4 } from 'uuid';
import { getCollection, addToCollection, findOneInCollection } from '../config/db.js';
import { checkForAlerts } from '../services/alertEngine.js';

// GET /api/health-logs/:residentId
export function getHealthLogs(req, res) {
  try {
    let logs = getCollection('healthLogs').filter((h) => h.residentId === req.params.residentId);
    const { startDate, endDate, limit = 30 } = req.query;

    if (startDate) logs = logs.filter((l) => new Date(l.date) >= new Date(startDate));
    if (endDate) logs = logs.filter((l) => new Date(l.date) <= new Date(endDate));

    logs.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json({ logs: logs.slice(0, parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch health logs', error: err.message });
  }
}

// POST /api/health-logs
export async function createHealthLog(req, res) {
  try {
    const data = req.body;
    const log = {
      id: uuidv4(),
      residentId: data.residentId,
      recordedBy: req.user.id,
      sleepDuration: parseFloat(data.sleepDuration) || 0,
      sleepFragmentation: parseInt(data.sleepFragmentation) || 0,
      sleepQuality: parseInt(data.sleepQuality) || 75,
      dailySteps: parseInt(data.dailySteps) || 0,
      activityLevel: data.activityLevel || 'moderate',
      heartRate: parseInt(data.heartRate) || 72,
      hrv: parseInt(data.hrv) || 45,
      bloodPressureSys: parseInt(data.bloodPressureSys) || 120,
      bloodPressureDia: parseInt(data.bloodPressureDia) || 80,
      temperature: parseFloat(data.temperature) || 36.6,
      gaitSpeed: parseFloat(data.gaitSpeed) || 0.8,
      balanceScore: parseInt(data.balanceScore) || 80,
      fallRiskScore: parseInt(data.fallRiskScore) || 15,
      mobilityScore: parseInt(data.mobilityScore) || 75,
      mealTimingConsistency: parseInt(data.mealTimingConsistency) || 80,
      date: data.date || new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
    };

    addToCollection('healthLogs', log);
    
    // Trigger alert engine
    await checkForAlerts(log.residentId, log);

    res.status(201).json({ message: 'Health log created', log });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create health log', error: err.message });
  }
}

// GET /api/health-logs/:residentId/trends
export function getHealthTrends(req, res) {
  try {
    const logs = getCollection('healthLogs')
      .filter((h) => h.residentId === req.params.residentId)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(-7);

    const trends = {
      dates: logs.map((l) => l.date),
      heartRate: logs.map((l) => l.heartRate),
      sleepDuration: logs.map((l) => l.sleepDuration),
      dailySteps: logs.map((l) => l.dailySteps),
      hrv: logs.map((l) => l.hrv),
      fallRiskScore: logs.map((l) => l.fallRiskScore),
      sleepQuality: logs.map((l) => l.sleepQuality),
      mobilityScore: logs.map((l) => l.mobilityScore),
    };

    res.json({ trends });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch trends', error: err.message });
  }
}
