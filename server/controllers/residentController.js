import { v4 as uuidv4 } from 'uuid';
import { getCollection, addToCollection, findOneInCollection, updateInCollection, removeFromCollection } from '../config/db.js';
import { checkForAlerts } from '../services/alertEngine.js';

// GET /api/residents
export function getResidents(req, res) {
  try {
    let residents = getCollection('residents');
    const { search, status, page = 1, limit = 50 } = req.query;

    // Role-based filtering
    if (req.user.role === 'caregiver') {
      const user = findOneInCollection('users', (u) => u.id === req.user.id);
      if (user?.assignedResidents?.length > 0) {
        residents = residents.filter((r) => user.assignedResidents.includes(r.id));
      }
    }

    if (req.user.role === 'family') {
      const user = findOneInCollection('users', (u) => u.id === req.user.id);
      if (user?.assignedResidents?.length > 0) {
        residents = residents.filter((r) => user.assignedResidents.includes(r.id));
      }
    }

    if (search) {
      const q = search.toLowerCase();
      residents = residents.filter(
        (r) => r.fullName.toLowerCase().includes(q) || r.roomNumber.toLowerCase().includes(q) || r.nhsNumber?.includes(q)
      );
    }

    if (status && status !== 'all') {
      residents = residents.filter((r) => r.status === status);
    }

    const total = residents.length;
    const start = (parseInt(page) - 1) * parseInt(limit);
    const paginated = residents.slice(start, start + parseInt(limit));

    res.json({ residents: paginated, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch residents', error: err.message });
  }
}

// GET /api/residents/:id
export function getResidentById(req, res) {
  try {
    const resident = findOneInCollection('residents', (r) => r.id === req.params.id);
    if (!resident) return res.status(404).json({ message: 'Resident not found' });

    // Get related data
    const healthLogs = getCollection('healthLogs').filter((h) => h.residentId === resident.id).sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 30);
    const alerts = getCollection('alerts').filter((a) => a.residentId === resident.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10);
    const notes = getCollection('notes').filter((n) => n.residentId === resident.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 20);

    // Get caregiver info
    let caregiver = null;
    if (resident.assignedCaregiver) {
      const cg = findOneInCollection('users', (u) => u.id === resident.assignedCaregiver);
      if (cg) caregiver = { id: cg.id, firstName: cg.firstName, lastName: cg.lastName, email: cg.email };
    }

    res.json({ resident, healthLogs, alerts, notes, caregiver });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch resident', error: err.message });
  }
}

// POST /api/residents
export async function createResident(req, res) {
  try {
    const data = req.body;
    const resident = {
      id: uuidv4(),
      fullName: data.fullName || '',
      age: parseInt(data.age) || 0,
      gender: data.gender || '',
      roomNumber: data.roomNumber || '',
      nhsNumber: data.nhsNumber || '',
      admissionDate: data.admissionDate || new Date().toISOString().split('T')[0],
      profileImage: data.profileImage || '',
      medicalHistory: data.medicalHistory || '',
      allergies: data.allergies || '',
      medications: data.medications || '',
      emergencyContacts: data.emergencyContacts || [],
      assignedCaregiver: data.assignedCaregiver || null,
      // Vitals
      heartRate: parseInt(data.heartRate) || 72,
      bloodPressureSys: parseInt(data.bloodPressureSys) || 120,
      bloodPressureDia: parseInt(data.bloodPressureDia) || 80,
      bmi: parseFloat(data.bmi) || 0,
      glucoseLevel: parseFloat(data.glucoseLevel) || 0,
      cholesterol: parseFloat(data.cholesterol) || 0,
      // Status
      status: data.status || 'stable',
      condition: data.condition || 'Routine Monitoring',
      symptoms: data.symptoms || [],
      lastAssessed: new Date().toISOString(),
      // Behavioral
      socialInteraction: data.socialInteraction || 'moderate',
      visitFrequency: parseInt(data.visitFrequency) || 0,
      timeOutsideRoom: parseFloat(data.timeOutsideRoom) || 0,
      cognitiveEngagement: data.cognitiveEngagement || 'moderate',
      // Sleep & Activity
      sleepTime: data.sleepTime || '',
      wakeTime: data.wakeTime || '',
      nightAwakenings: parseInt(data.nightAwakenings) || 0,
      dailySteps: parseInt(data.dailySteps) || 0,
      gaitSpeed: parseFloat(data.gaitSpeed) || 0,
      balanceIssues: data.balanceIssues || 'None',
      // Environmental
      airQualityPm: parseFloat(data.airQualityPm) || 0,
      co2Level: parseInt(data.co2Level) || 0,
      sunlightExposure: parseFloat(data.sunlightExposure) || 0,
      indoorLighting: data.indoorLighting || 'Adequate',
      screenTimeNight: parseFloat(data.screenTimeNight) || 0,
      // Meal
      mealBreakfast: data.mealBreakfast || '',
      mealLunch: data.mealLunch || '',
      mealDinner: data.mealDinner || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addToCollection('residents', resident);
    
    // Trigger alert engine
    await checkForAlerts(resident.id);

    res.status(201).json({ message: 'Resident created', resident });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create resident', error: err.message });
  }
}

// PUT /api/residents/:id
export async function updateResident(req, res) {
  try {
    const updated = updateInCollection('residents', req.params.id, req.body);
    if (!updated) return res.status(404).json({ message: 'Resident not found' });

    // Trigger alert engine check on update
    await checkForAlerts(req.params.id);

    res.json({ message: 'Resident updated', resident: updated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update resident', error: err.message });
  }
}

// DELETE /api/residents/:id
export function deleteResident(req, res) {
  try {
    const removed = removeFromCollection('residents', req.params.id);
    if (!removed) return res.status(404).json({ message: 'Resident not found' });
    res.json({ message: 'Resident removed' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete resident', error: err.message });
  }
}
