import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, '..', 'data.json');
const hash = (pw) => bcrypt.hashSync(pw, 12);

const users = [
  { id: uuidv4(), email: 'admin@carehouse.nhs.uk', password: hash('Admin@123'), firstName: 'Dr. James', lastName: 'Wilson', role: 'admin', profileImage: '', assignedResidents: [], isActive: true, lastLogin: new Date().toISOString(), refreshToken: '', passwordResetToken: null, passwordResetExpires: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: uuidv4(), email: 'sarah.nurse@carehouse.nhs.uk', password: hash('Nurse@123'), firstName: 'Sarah', lastName: 'Mitchell', role: 'caregiver', profileImage: '', assignedResidents: [], isActive: true, lastLogin: new Date().toISOString(), refreshToken: '', passwordResetToken: null, passwordResetExpires: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: uuidv4(), email: 'family@example.com', password: hash('Family@123'), firstName: 'Emily', lastName: 'Thompson', role: 'family', profileImage: '', assignedResidents: [], isActive: true, lastLogin: new Date().toISOString(), refreshToken: '', passwordResetToken: null, passwordResetExpires: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

const rIds = Array.from({ length: 8 }, () => uuidv4());
const mkR = (i, o) => ({ id: rIds[i], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), assignedCaregiver: users[1].id, ...o });

const residents = [
  mkR(0, { fullName:'Margaret Thompson',age:78,gender:'Female',roomNumber:'A-12',nhsNumber:'943 476 5671',admissionDate:'2024-11-03',medicalHistory:'Type 2 Diabetes, Hypertension',allergies:'Penicillin',medications:'Metformin 500mg, Lisinopril 10mg',emergencyContacts:[{name:'Emily Thompson',relation:'Daughter',phone:'07700 900123'}],heartRate:102,bloodPressureSys:158,bloodPressureDia:94,bmi:26.3,glucoseLevel:7.8,cholesterol:5.2,status:'critical',condition:'Possible Pneumonia',symptoms:['Shortness of Breath','Fever / High Temperature','Fatigue / Low Energy'],lastAssessed:new Date().toISOString(),socialInteraction:'low',visitFrequency:2,timeOutsideRoom:1.5,cognitiveEngagement:'moderate',sleepTime:'22:00',wakeTime:'06:30',nightAwakenings:3,dailySteps:800,gaitSpeed:0.5,balanceIssues:'Frequent instability',airQualityPm:15,co2Level:850,sunlightExposure:0.5,indoorLighting:'Dim',screenTimeNight:1.5,mealBreakfast:'08:30',mealLunch:'12:30',mealDinner:'18:00',profileImage:'' }),
  mkR(1, { fullName:'Robert Sinclair',age:84,gender:'Male',roomNumber:'B-07',nhsNumber:'512 388 1029',admissionDate:'2024-09-17',medicalHistory:'Atrial Fibrillation, Previous MI',allergies:'None',medications:'Warfarin 3mg, Bisoprolol 5mg',emergencyContacts:[{name:'John Sinclair',relation:'Son',phone:'07700 900456'}],heartRate:88,bloodPressureSys:145,bloodPressureDia:87,bmi:24.1,glucoseLevel:5.4,cholesterol:4.2,status:'warning',condition:'Cardiac Monitoring',symptoms:['Chest Pain','Dizziness / Falls'],lastAssessed:new Date().toISOString(),socialInteraction:'moderate',visitFrequency:3,timeOutsideRoom:3,cognitiveEngagement:'high',sleepTime:'21:30',wakeTime:'06:00',nightAwakenings:1,dailySteps:2200,gaitSpeed:0.7,balanceIssues:'Minor sway',airQualityPm:10,co2Level:650,sunlightExposure:2,indoorLighting:'Adequate',screenTimeNight:0.5,mealBreakfast:'07:45',mealLunch:'12:15',mealDinner:'17:45',profileImage:'' }),
  mkR(2, { fullName:'Dorothy Evans',age:71,gender:'Female',roomNumber:'A-05',nhsNumber:'731 204 8843',admissionDate:'2025-01-22',medicalHistory:'Osteoarthritis',allergies:'Ibuprofen',medications:'Paracetamol 500mg PRN',emergencyContacts:[{name:'Peter Evans',relation:'Husband',phone:'07700 900789'}],heartRate:74,bloodPressureSys:122,bloodPressureDia:78,bmi:23.5,glucoseLevel:5.1,cholesterol:4.5,status:'stable',condition:'Routine Monitoring',symptoms:[],lastAssessed:new Date().toISOString(),socialInteraction:'high',visitFrequency:5,timeOutsideRoom:6,cognitiveEngagement:'high',sleepTime:'22:30',wakeTime:'07:00',nightAwakenings:0,dailySteps:4500,gaitSpeed:0.9,balanceIssues:'None',airQualityPm:8,co2Level:500,sunlightExposure:3,indoorLighting:'Bright',screenTimeNight:0,mealBreakfast:'07:30',mealLunch:'12:00',mealDinner:'17:30',profileImage:'' }),
  mkR(3, { fullName:'Harold Pemberton',age:91,gender:'Male',roomNumber:'C-03',nhsNumber:'284 917 3350',admissionDate:'2024-07-08',medicalHistory:'Early-stage Dementia, Hypertension',allergies:'Sulfonamides',medications:'Donepezil 10mg, Amlodipine 5mg',emergencyContacts:[{name:'Susan Pemberton',relation:'Daughter',phone:'07700 901234'}],heartRate:79,bloodPressureSys:136,bloodPressureDia:82,bmi:22.8,glucoseLevel:5.6,cholesterol:4.9,status:'warning',condition:'Cognitive Decline Risk',symptoms:['Memory Loss','Confusion / Disorientation'],lastAssessed:new Date().toISOString(),socialInteraction:'low',visitFrequency:1,timeOutsideRoom:1,cognitiveEngagement:'low',sleepTime:'20:00',wakeTime:'05:00',nightAwakenings:4,dailySteps:400,gaitSpeed:0.4,balanceIssues:'Fall risk — high',airQualityPm:18,co2Level:1100,sunlightExposure:0.5,indoorLighting:'Dim',screenTimeNight:3,mealBreakfast:'09:30',mealLunch:'13:00',mealDinner:'18:30',profileImage:'' }),
  mkR(4, { fullName:'Edith Wallace',age:66,gender:'Female',roomNumber:'B-14',nhsNumber:'607 532 9914',admissionDate:'2025-03-11',medicalHistory:'Well-controlled asthma',allergies:'None',medications:'Salbutamol PRN',emergencyContacts:[{name:'Mark Wallace',relation:'Son',phone:'07700 902345'}],heartRate:68,bloodPressureSys:118,bloodPressureDia:74,bmi:22.1,glucoseLevel:4.9,cholesterol:4.1,status:'stable',condition:'Routine Monitoring',symptoms:[],lastAssessed:new Date().toISOString(),socialInteraction:'high',visitFrequency:4,timeOutsideRoom:5,cognitiveEngagement:'high',sleepTime:'23:00',wakeTime:'07:30',nightAwakenings:0,dailySteps:5200,gaitSpeed:1.0,balanceIssues:'None',airQualityPm:7,co2Level:450,sunlightExposure:3.5,indoorLighting:'Bright',screenTimeNight:0.5,mealBreakfast:'07:00',mealLunch:'12:00',mealDinner:'18:00',profileImage:'' }),
  mkR(5, { fullName:'George Hartley',age:80,gender:'Male',roomNumber:'D-02',nhsNumber:'398 841 2276',admissionDate:'2024-12-29',medicalHistory:'Recurrent UTIs, BPH',allergies:'Trimethoprim',medications:'Tamsulosin 400mcg, Nitrofurantoin 100mg',emergencyContacts:[{name:'Anne Hartley',relation:'Wife',phone:'07700 903456'}],heartRate:98,bloodPressureSys:149,bloodPressureDia:91,bmi:27.4,glucoseLevel:6.3,cholesterol:5.5,status:'critical',condition:'UTI Detected',symptoms:['Fever / High Temperature','Confusion / Disorientation','Fatigue / Low Energy'],lastAssessed:new Date().toISOString(),socialInteraction:'low',visitFrequency:2,timeOutsideRoom:0.5,cognitiveEngagement:'low',sleepTime:'21:00',wakeTime:'05:30',nightAwakenings:5,dailySteps:300,gaitSpeed:0.3,balanceIssues:'Fall risk — high',airQualityPm:20,co2Level:950,sunlightExposure:0,indoorLighting:'Dim',screenTimeNight:2,mealBreakfast:'10:30',mealLunch:'14:00',mealDinner:'19:00',profileImage:'' }),
  mkR(6, { fullName:'Beatrice Cunningham',age:75,gender:'Female',roomNumber:'A-08',nhsNumber:'155 662 3387',admissionDate:'2025-02-14',medicalHistory:'COPD, Osteoporosis',allergies:'Codeine',medications:'Tiotropium 18mcg, Alendronate 70mg weekly',emergencyContacts:[{name:'Richard Cunningham',relation:'Son',phone:'07700 904567'}],heartRate:82,bloodPressureSys:130,bloodPressureDia:84,bmi:21.5,glucoseLevel:5.3,cholesterol:4.7,status:'stable',condition:'COPD Management',symptoms:['Shortness of Breath'],lastAssessed:new Date().toISOString(),socialInteraction:'moderate',visitFrequency:3,timeOutsideRoom:3.5,cognitiveEngagement:'moderate',sleepTime:'22:00',wakeTime:'06:45',nightAwakenings:1,dailySteps:2800,gaitSpeed:0.7,balanceIssues:'Minor sway',airQualityPm:12,co2Level:700,sunlightExposure:1.5,indoorLighting:'Adequate',screenTimeNight:1,mealBreakfast:'08:00',mealLunch:'12:30',mealDinner:'17:30',profileImage:'' }),
  mkR(7, { fullName:'Arthur Whitfield',age:87,gender:'Male',roomNumber:'C-11',nhsNumber:'822 109 4458',admissionDate:'2024-10-05',medicalHistory:"Parkinson's Disease, Depression",allergies:'None',medications:'Levodopa/Carbidopa 100/25mg, Sertraline 50mg',emergencyContacts:[{name:'Linda Whitfield',relation:'Daughter',phone:'07700 905678'}],heartRate:71,bloodPressureSys:125,bloodPressureDia:79,bmi:23.2,glucoseLevel:5.0,cholesterol:4.3,status:'warning',condition:'Tremor Monitoring',symptoms:['Difficulty Walking','Mood Changes'],lastAssessed:new Date().toISOString(),socialInteraction:'low',visitFrequency:1,timeOutsideRoom:1.5,cognitiveEngagement:'moderate',sleepTime:'21:30',wakeTime:'06:00',nightAwakenings:2,dailySteps:1200,gaitSpeed:0.5,balanceIssues:'Frequent instability',airQualityPm:11,co2Level:600,sunlightExposure:1,indoorLighting:'Adequate',screenTimeNight:0.5,mealBreakfast:'08:15',mealLunch:'12:15',mealDinner:'17:45',profileImage:'' }),
];

users[1].assignedResidents = rIds;
users[2].assignedResidents = [rIds[0]];

// Health Logs — 7 days per resident
const healthLogs = [];
for (const r of residents) {
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const j = () => Math.round((Math.random()-0.5)*10);
    const jf = () => +((Math.random()-0.5)).toFixed(1);
    healthLogs.push({ id:uuidv4(), residentId:r.id, recordedBy:users[1].id,
      sleepDuration:Math.max(3,+(6.5+jf()).toFixed(1)), sleepFragmentation:Math.max(0,15+j()), sleepQuality:Math.max(20,Math.min(100,(r.status==='critical'?45:r.status==='warning'?60:80)+j())),
      dailySteps:Math.max(100,r.dailySteps+j()*50), activityLevel:r.dailySteps>3000?'high':r.dailySteps>1000?'moderate':'low',
      heartRate:Math.max(50,r.heartRate+j()), hrv:Math.max(10,(r.status==='critical'?25:r.status==='warning'?35:50)+j()),
      bloodPressureSys:r.bloodPressureSys+j(), bloodPressureDia:r.bloodPressureDia+Math.round(j()/2),
      temperature:+(36.4+Math.random()*(r.symptoms?.includes('Fever / High Temperature')?2.5:0.6)).toFixed(1),
      gaitSpeed:+(r.gaitSpeed+(jf()*0.1)).toFixed(2), balanceScore:Math.max(20,Math.min(100,(r.gaitSpeed>0.7?80:50)+j())),
      fallRiskScore:Math.max(0,Math.min(100,(r.gaitSpeed<0.6?70:20)+j())), mobilityScore:Math.max(10,Math.min(100,(r.dailySteps>2000?75:40)+j())),
      mealTimingConsistency:Math.max(30,Math.min(100,75+j())), date:d.toISOString().split('T')[0], createdAt:d.toISOString()
    });
  }
}

// Alerts
const alerts = [
  { id:uuidv4(), residentId:rIds[0], severity:'critical', type:'abnormal_hr', message:'High fever (38.9°C) + shortness of breath — Possible Pneumonia. Immediate review recommended.', resolved:false, resolvedBy:null, resolvedAt:null, createdAt:new Date().toISOString() },
  { id:uuidv4(), residentId:rIds[5], severity:'critical', type:'abnormal_hr', message:'Elevated temperature + confusion onset — UTI indicators detected.', resolved:false, resolvedBy:null, resolvedAt:null, createdAt:new Date().toISOString() },
  { id:uuidv4(), residentId:rIds[1], severity:'warning', type:'abnormal_hr', message:'Irregular heart rate pattern (88 bpm resting). Cardiac monitoring advised.', resolved:false, resolvedBy:null, resolvedAt:null, createdAt:new Date().toISOString() },
  { id:uuidv4(), residentId:rIds[3], severity:'warning', type:'cognitive_decline', message:'Memory lapses + disorientation reported. Cognitive assessment due.', resolved:false, resolvedBy:null, resolvedAt:null, createdAt:new Date().toISOString() },
  { id:uuidv4(), residentId:rIds[3], severity:'critical', type:'fall', message:'Fall detected in room C-03. Resident conscious but disoriented.', resolved:false, resolvedBy:null, resolvedAt:null, createdAt:new Date(Date.now()-3600000).toISOString() },
  { id:uuidv4(), residentId:rIds[7], severity:'warning', type:'inactivity', message:'Extended inactivity period detected (>4 hours). Wellness check recommended.', resolved:false, resolvedBy:null, resolvedAt:null, createdAt:new Date(Date.now()-7200000).toISOString() },
  { id:uuidv4(), residentId:rIds[5], severity:'warning', type:'missed_medication', message:'Evening medication not recorded as administered.', resolved:true, resolvedBy:users[1].id, resolvedAt:new Date(Date.now()-1800000).toISOString(), createdAt:new Date(Date.now()-10800000).toISOString() },
  { id:uuidv4(), residentId:rIds[0], severity:'warning', type:'sleep_anomaly', message:'Sleep fragmentation increased 40% over past 3 nights.', resolved:false, resolvedBy:null, resolvedAt:null, createdAt:new Date(Date.now()-14400000).toISOString() },
];

// Notes
const notes = [
  { id:uuidv4(), residentId:rIds[0], authorId:users[1].id, content:'Margaret appeared more breathless during morning rounds. Temperature elevated to 38.9°C. GP contacted.', category:'observation', createdAt:new Date().toISOString() },
  { id:uuidv4(), residentId:rIds[0], authorId:users[1].id, content:'Administered Paracetamol 1g as per PRN protocol. Reassess in 2 hours.', category:'medication', createdAt:new Date(Date.now()-3600000).toISOString() },
  { id:uuidv4(), residentId:rIds[1], authorId:users[1].id, content:'Robert reported mild chest discomfort after lunch. ECG shows no acute changes.', category:'observation', createdAt:new Date(Date.now()-7200000).toISOString() },
  { id:uuidv4(), residentId:rIds[3], authorId:users[1].id, content:'Harold found wandering in corridor at 03:20. Gently redirected to room.', category:'incident', createdAt:new Date(Date.now()-28800000).toISOString() },
  { id:uuidv4(), residentId:rIds[3], authorId:users[0].id, content:'MMSE score: 18/30 (previous: 22/30). Decline noted. Referral initiated.', category:'observation', createdAt:new Date(Date.now()-86400000).toISOString() },
  { id:uuidv4(), residentId:rIds[5], authorId:users[1].id, content:'George showing acute confusion this morning. Urine sample collected — dark and cloudy.', category:'observation', createdAt:new Date().toISOString() },
  { id:uuidv4(), residentId:rIds[2], authorId:users[1].id, content:'Dorothy in great spirits. Participated in garden walk and art class. No concerns.', category:'general', createdAt:new Date(Date.now()-86400000).toISOString() },
  { id:uuidv4(), residentId:rIds[4], authorId:users[1].id, content:'Edith completed daily exercises independently. Lung function stable.', category:'observation', createdAt:new Date(Date.now()-43200000).toISOString() },
  { id:uuidv4(), residentId:rIds[6], authorId:users[1].id, content:'Beatrice had mild SOB during morning routine, relieved with Salbutamol. O2 sats 94%.', category:'observation', createdAt:new Date(Date.now()-3600000).toISOString() },
  { id:uuidv4(), residentId:rIds[7], authorId:users[1].id, content:"Arthur's tremor slightly worse today. Medication timing checked — compliant.", category:'observation', createdAt:new Date(Date.now()-7200000).toISOString() },
];

const data = { users, residents, healthLogs, alerts, notes };
fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
console.log('✅ Seed data written successfully');
console.log(`   ${users.length} users | ${residents.length} residents | ${healthLogs.length} health logs | ${alerts.length} alerts | ${notes.length} notes`);
console.log('\n   Login: admin@carehouse.nhs.uk / Admin@123');
console.log('   Login: sarah.nurse@carehouse.nhs.uk / Nurse@123');
console.log('   Login: family@example.com / Family@123');
