import { v4 as uuidv4 } from 'uuid';
import { getCollection, addToCollection, updateInCollection } from '../config/db.js';

// GET /api/alerts
export function getAlerts(req, res) {
  try {
    let alerts = getCollection('alerts');
    const { severity, resolved, residentId, limit = 50 } = req.query;

    if (severity) alerts = alerts.filter((a) => a.severity === severity);
    if (resolved !== undefined) alerts = alerts.filter((a) => a.resolved === (resolved === 'true'));
    if (residentId) alerts = alerts.filter((a) => a.residentId === residentId);

    alerts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Enrich with resident names
    const residents = getCollection('residents');
    const enriched = alerts.slice(0, parseInt(limit)).map((alert) => {
      const resident = residents.find((r) => r.id === alert.residentId);
      return { ...alert, residentName: resident?.fullName || 'Unknown', roomNumber: resident?.roomNumber || '—' };
    });

    res.json({ alerts: enriched, total: alerts.length });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch alerts', error: err.message });
  }
}

// POST /api/alerts
export function createAlert(req, res) {
  try {
    const data = req.body;
    const alert = {
      id: uuidv4(),
      residentId: data.residentId,
      severity: data.severity || 'warning',
      type: data.type || 'general',
      message: data.message || '',
      resolved: false,
      resolvedBy: null,
      resolvedAt: null,
      createdAt: new Date().toISOString(),
    };

    addToCollection('alerts', alert);
    res.status(201).json({ message: 'Alert created', alert });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create alert', error: err.message });
  }
}

// PATCH /api/alerts/:id/resolve
export function resolveAlert(req, res) {
  try {
    const updated = updateInCollection('alerts', req.params.id, {
      resolved: true,
      resolvedBy: req.user.id,
      resolvedAt: new Date().toISOString(),
    });
    if (!updated) return res.status(404).json({ message: 'Alert not found' });
    res.json({ message: 'Alert resolved', alert: updated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to resolve alert', error: err.message });
  }
}

// GET /api/alerts/stats
export function getAlertStats(req, res) {
  try {
    const alerts = getCollection('alerts');
    const unresolved = alerts.filter((a) => !a.resolved);
    res.json({
      total: alerts.length,
      unresolved: unresolved.length,
      critical: unresolved.filter((a) => a.severity === 'critical').length,
      warning: unresolved.filter((a) => a.severity === 'warning').length,
      info: unresolved.filter((a) => a.severity === 'info').length,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch alert stats', error: err.message });
  }
}
