import { getCollection, findOneInCollection } from '../config/db.js';
import { generateWellnessInsights } from '../services/aiWellnessEngine.js';

// GET /api/analytics/overview
export function getOverview(req, res) {
  try {
    const residents = getCollection('residents');
    const alerts = getCollection('alerts').filter((a) => !a.resolved);
    const healthLogs = getCollection('healthLogs');

    const overview = {
      totalResidents: residents.length,
      criticalResidents: residents.filter((r) => r.status === 'critical').length,
      warningResidents: residents.filter((r) => r.status === 'warning').length,
      stableResidents: residents.filter((r) => r.status === 'stable').length,
      activeAlerts: alerts.length,
      criticalAlerts: alerts.filter((a) => a.severity === 'critical').length,
      avgHeartRate: residents.length > 0 ? Math.round(residents.reduce((sum, r) => sum + (r.heartRate || 72), 0) / residents.length) : 0,
      avgDailySteps: residents.length > 0 ? Math.round(residents.reduce((sum, r) => sum + (r.dailySteps || 0), 0) / residents.length) : 0,
      facilityWellnessScore: calculateFacilityScore(residents, alerts),
      recentHealthLogs: healthLogs.length,
      occupancyRate: Math.round((residents.length / 50) * 100), // assume 50 capacity
    };

    res.json(overview);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch overview', error: err.message });
  }
}

// GET /api/analytics/wellness/:residentId
export function getWellnessInsights(req, res) {
  try {
    const resident = findOneInCollection('residents', (r) => r.id === req.params.residentId);
    if (!resident) return res.status(404).json({ message: 'Resident not found' });

    const healthLogs = getCollection('healthLogs')
      .filter((h) => h.residentId === resident.id)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 7);

    const insights = generateWellnessInsights(resident, healthLogs);
    res.json({ insights, residentId: resident.id, residentName: resident.fullName });
  } catch (err) {
    res.status(500).json({ message: 'Failed to generate insights', error: err.message });
  }
}

// GET /api/analytics/trends
export function getFacilityTrends(req, res) {
  try {
    const healthLogs = getCollection('healthLogs');
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayLogs = healthLogs.filter((l) => l.date === dateStr);
      last7Days.push({
        date: dateStr,
        avgHeartRate: dayLogs.length > 0 ? Math.round(dayLogs.reduce((s, l) => s + l.heartRate, 0) / dayLogs.length) : null,
        avgSleepDuration: dayLogs.length > 0 ? +(dayLogs.reduce((s, l) => s + l.sleepDuration, 0) / dayLogs.length).toFixed(1) : null,
        avgSteps: dayLogs.length > 0 ? Math.round(dayLogs.reduce((s, l) => s + l.dailySteps, 0) / dayLogs.length) : null,
        totalAlerts: getCollection('alerts').filter((a) => a.createdAt?.startsWith(dateStr)).length,
      });
    }

    res.json({ trends: last7Days });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch trends', error: err.message });
  }
}

function calculateFacilityScore(residents, alerts) {
  if (residents.length === 0) return 100;
  const stableRatio = residents.filter((r) => r.status === 'stable').length / residents.length;
  const alertPenalty = Math.min(alerts.length * 3, 30);
  return Math.max(0, Math.round(stableRatio * 100 - alertPenalty));
}
