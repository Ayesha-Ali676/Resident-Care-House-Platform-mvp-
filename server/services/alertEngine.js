import { v4 as uuidv4 } from 'uuid';
import { getCollection, addToCollection, updateInCollection, findOneInCollection } from '../config/db.js';

/**
 * Checks a resident's data and health logs for potential alerts.
 * @param {string} residentId - The ID of the resident to check.
 * @param {Object} latestLog - The latest health log entry (optional).
 */
export async function checkForAlerts(residentId, latestLog = null) {
  const resident = findOneInCollection('residents', (r) => r.id === residentId);
  if (!resident) return;

  const alerts = [];

  // 1. Vitals Checks
  if (resident.heartRate > 110) {
    alerts.push({
      severity: 'critical',
      type: 'abnormal_hr',
      message: `Critically high heart rate detected: ${resident.heartRate} bpm.`,
    });
  } else if (resident.heartRate < 50) {
    alerts.push({
      severity: 'warning',
      type: 'abnormal_hr',
      message: `Low heart rate detected: ${resident.heartRate} bpm.`,
    });
  }

  if (resident.bloodPressureSys > 160 || resident.bloodPressureDia > 100) {
    alerts.push({
      severity: 'critical',
      type: 'hypertension',
      message: `Severe hypertension detected: ${resident.bloodPressureSys}/${resident.bloodPressureDia} mmHg.`,
    });
  }

  // 2. Symptom-based Alerts
  if (resident.symptoms?.includes('Chest Pain')) {
    alerts.push({
      severity: 'critical',
      type: 'chest_pain',
      message: `Resident reporting chest pain. Immediate clinical assessment required.`,
    });
  }

  if (resident.symptoms?.includes('Shortness of Breath')) {
    alerts.push({
      severity: 'critical',
      type: 'respiratory_distress',
      message: `Resident reporting shortness of breath. Monitor oxygen saturation.`,
    });
  }

  // 3. Log-based Alerts (if latestLog provided)
  if (latestLog) {
    if (latestLog.temperature > 38.0) {
      alerts.push({
        severity: 'critical',
        type: 'fever',
        message: `High fever detected: ${latestLog.temperature}°C.`,
      });
    }

    if (latestLog.fallRiskScore > 70) {
      alerts.push({
        severity: 'warning',
        type: 'fall_risk',
        message: `High fall risk score (${latestLog.fallRiskScore}) calculated from gait and balance analysis.`,
      });
    }
  }

  // 4. Behavioral / Environmental Alerts
  if (resident.co2Level > 1500) {
    alerts.push({
      severity: 'warning',
      type: 'environmental',
      message: `Dangerously high CO2 levels (${resident.co2Level} ppm) in room ${resident.roomNumber}.`,
    });
  }

  // Save alerts if any
  for (const a of alerts) {
    // Avoid duplicate active alerts of same type for same resident in short period
    const existingActive = getCollection('alerts').find(
      (ex) => ex.residentId === residentId && ex.type === a.type && !ex.resolved
    );

    if (!existingActive) {
      const alert = {
        id: uuidv4(),
        residentId,
        severity: a.severity,
        type: a.type,
        message: a.message,
        resolved: false,
        resolvedBy: null,
        resolvedAt: null,
        createdAt: new Date().toISOString(),
      };
      addToCollection('alerts', alert);
      
      // Update resident status if critical
      if (a.severity === 'critical' && resident.status !== 'critical') {
        updateInCollection('residents', residentId, { status: 'critical' });
      } else if (a.severity === 'warning' && resident.status === 'stable') {
        updateInCollection('residents', residentId, { status: 'warning' });
      }
    }
  }
}
