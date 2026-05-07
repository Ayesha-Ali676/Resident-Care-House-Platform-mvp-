// ─── AI Wellness Insight Engine (Mock) ────────────────────────────────────────
// Generates AI-style observations based on resident data and health logs.

export function generateWellnessInsights(resident, healthLogs) {
  const insights = [];

  // Sleep Analysis
  if (healthLogs.length >= 2) {
    const recentSleep = healthLogs.slice(0, 3).map((l) => l.sleepDuration);
    const avgSleep = recentSleep.reduce((a, b) => a + b, 0) / recentSleep.length;
    if (avgSleep < 5) {
      insights.push({
        type: 'sleep',
        severity: 'warning',
        title: 'Sleep Duration Below Threshold',
        message: `Average sleep has dropped to ${avgSleep.toFixed(1)} hours over the last ${recentSleep.length} days. Recommended minimum is 7 hours for elderly residents.`,
        confidence: 84,
        recommendation: 'Review evening routine. Consider reducing caffeine after 2pm. Check room temperature and lighting.',
        icon: '🌙',
      });
    }
    const sleepQualities = healthLogs.slice(0, 3).map((l) => l.sleepQuality || 75);
    const avgQuality = sleepQualities.reduce((a, b) => a + b, 0) / sleepQualities.length;
    if (avgQuality < 60) {
      insights.push({
        type: 'sleep',
        severity: 'warning',
        title: 'Sleep Quality Declining',
        message: `Sleep quality has decreased to ${Math.round(avgQuality)}% this week, a ${Math.round(75 - avgQuality)}% decline from baseline.`,
        confidence: 78,
        recommendation: 'Investigate potential causes: pain, anxiety, medication side effects. Consider sleep hygiene assessment.',
        icon: '😴',
      });
    }
  }

  // Mobility / Fall Risk
  if (resident.gaitSpeed > 0 && resident.gaitSpeed < 0.6) {
    insights.push({
      type: 'mobility',
      severity: 'critical',
      title: 'Elevated Fall Risk Detected',
      message: `Gait speed of ${resident.gaitSpeed} m/s is below the safe threshold (0.8 m/s). Combined with ${resident.balanceIssues || 'reported balance issues'}, fall risk is elevated.`,
      confidence: 88,
      recommendation: 'Review mobility aids. Ensure non-slip footwear. Consider physiotherapy referral. Update care plan.',
      icon: '🚶',
    });
  }

  if (healthLogs.length >= 2) {
    const recentSteps = healthLogs.slice(0, 3).map((l) => l.dailySteps);
    const avgSteps = recentSteps.reduce((a, b) => a + b, 0) / recentSteps.length;
    if (avgSteps < 500) {
      insights.push({
        type: 'activity',
        severity: 'warning',
        title: 'Very Low Activity Levels',
        message: `Average daily steps have fallen to ${Math.round(avgSteps)}. This level of inactivity may accelerate physical decline.`,
        confidence: 82,
        recommendation: 'Encourage gentle walking exercises. Consider group activity sessions. Review mobility limitations.',
        icon: '📉',
      });
    }
  }

  // Heart Rate
  if (resident.heartRate > 100) {
    insights.push({
      type: 'cardiac',
      severity: 'critical',
      title: 'Elevated Resting Heart Rate',
      message: `Resting heart rate of ${resident.heartRate} bpm exceeds normal range (60-100 bpm). Continuous monitoring advised.`,
      confidence: 91,
      recommendation: 'ECG monitoring recommended. Check medication interactions. Contact on-call physician if persistent.',
      icon: '❤️',
    });
  } else if (resident.heartRate < 50) {
    insights.push({
      type: 'cardiac',
      severity: 'warning',
      title: 'Low Resting Heart Rate',
      message: `Resting heart rate of ${resident.heartRate} bpm is below normal range. May indicate medication effects or cardiac condition.`,
      confidence: 76,
      recommendation: 'Review beta-blocker dosage. Schedule cardiac assessment if not already planned.',
      icon: '💓',
    });
  }

  // Social Isolation
  if (resident.visitFrequency <= 1 && resident.timeOutsideRoom < 2) {
    insights.push({
      type: 'social',
      severity: 'warning',
      title: 'Low Social Interaction Detected',
      message: `${resident.fullName} has had only ${resident.visitFrequency} visit(s) this week and spends less than ${resident.timeOutsideRoom} hours outside their room daily.`,
      confidence: 73,
      recommendation: 'Encourage participation in common area activities. Notify family members. Consider befriending service.',
      icon: '👥',
    });
  }

  // Cognitive
  if (resident.symptoms?.includes('Memory Loss') || resident.symptoms?.includes('Confusion / Disorientation')) {
    insights.push({
      type: 'cognitive',
      severity: 'warning',
      title: 'Cognitive Decline Indicators Present',
      message: 'Recent observations show signs of memory loss and/or confusion. These may indicate early cognitive decline requiring assessment.',
      confidence: 71,
      recommendation: 'Schedule MMSE cognitive assessment. Inform care coordinator and GP. Document progression patterns.',
      icon: '🧠',
    });
  }

  // Meal Timing
  if (resident.mealBreakfast && resident.mealLunch) {
    const bHour = parseInt(resident.mealBreakfast.split(':')[0]);
    if (bHour > 10) {
      insights.push({
        type: 'nutrition',
        severity: 'info',
        title: 'Irregular Meal Timing Observed',
        message: `Breakfast is consistently taken after 10am, which may affect medication schedules and blood sugar levels.`,
        confidence: 67,
        recommendation: 'Review meal schedule. Coordinate with medication timing. Monitor glucose levels if diabetic.',
        icon: '🍽️',
      });
    }
  }

  // Environmental
  if (resident.co2Level > 1000) {
    insights.push({
      type: 'environmental',
      severity: 'warning',
      title: 'Elevated CO₂ Levels in Room',
      message: `CO₂ concentration of ${resident.co2Level} ppm exceeds recommended limit (1000 ppm). May affect sleep quality and cognitive function.`,
      confidence: 85,
      recommendation: 'Improve room ventilation. Check HVAC system. Consider portable air purifier.',
      icon: '🌫️',
    });
  }

  if (resident.screenTimeNight > 2) {
    insights.push({
      type: 'environmental',
      severity: 'info',
      title: 'High Night Screen Exposure',
      message: `${resident.screenTimeNight} hours of screen exposure after 9pm detected. Blue light may be disrupting circadian rhythm.`,
      confidence: 69,
      recommendation: 'Recommend blue light filtering. Encourage reading or audiobooks instead. Set device curfew.',
      icon: '📱',
    });
  }

  // Blood Pressure
  if (resident.bloodPressureSys > 140 || resident.bloodPressureDia > 90) {
    insights.push({
      type: 'cardiac',
      severity: 'warning',
      title: 'Hypertension Indicators',
      message: `Blood pressure reading ${resident.bloodPressureSys}/${resident.bloodPressureDia} mmHg is above normal range (120/80).`,
      confidence: 86,
      recommendation: 'Schedule GP review. Monitor BP twice daily. Review current antihypertensive medication.',
      icon: '💉',
    });
  }

  // Wellness Score calculation
  let wellnessScore = 85;
  insights.forEach((i) => {
    if (i.severity === 'critical') wellnessScore -= 15;
    else if (i.severity === 'warning') wellnessScore -= 8;
    else wellnessScore -= 3;
  });
  wellnessScore = Math.max(10, Math.min(100, wellnessScore));

  // Biological age estimation
  let bioAge = resident.age || 75;
  if (resident.dailySteps > 3000) bioAge -= 2;
  if (resident.heartRate >= 60 && resident.heartRate <= 80) bioAge -= 1;
  if (insights.filter((i) => i.severity === 'critical').length > 0) bioAge += 3;
  if (insights.filter((i) => i.severity === 'warning').length > 2) bioAge += 2;

  return {
    insights,
    wellnessScore,
    biologicalAge: Math.round(bioAge),
    totalInsights: insights.length,
    criticalInsights: insights.filter((i) => i.severity === 'critical').length,
    warningInsights: insights.filter((i) => i.severity === 'warning').length,
  };
}
