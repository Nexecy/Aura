const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');
const db = require('../config/database');
const logger = require('../utils/logger');

const router = express.Router();

// Log wellness check-in
router.post('/checkins', authenticateToken, [
  body('checkinDate').optional().isISO8601(),
  body('energyLevel').optional().isInt({ min: 1, max: 10 }),
  body('moodScore').optional().isInt({ min: 1, max: 10 }),
  body('stressLevel').optional().isInt({ min: 1, max: 10 }),
  body('focusScore').optional().isInt({ min: 1, max: 10 }),
  body('motivationLevel').optional().isInt({ min: 1, max: 10 }),
  body('sleepQuality').optional().isInt({ min: 1, max: 10 }),
  body('hydrationLevel').optional().isInt({ min: 1, max: 10 }),
  body('notes').optional().isString(),
  body('additionalData').optional().isObject()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      checkinDate,
      energyLevel,
      moodScore,
      stressLevel,
      focusScore,
      motivationLevel,
      sleepQuality,
      hydrationLevel,
      notes,
      additionalData
    } = req.body;

    const checkinData = {
      user_id: req.user.id,
      checkin_date: checkinDate ? new Date(checkinDate) : new Date(),
      energy_level: energyLevel,
      mood_score: moodScore,
      stress_level: stressLevel,
      focus_score: focusScore,
      motivation_level: motivationLevel,
      sleep_quality: sleepQuality,
      hydration_level: hydrationLevel,
      notes: notes,
      additional_data: additionalData
    };

    // Remove undefined values
    Object.keys(checkinData).forEach(key => {
      if (checkinData[key] === undefined) {
        delete checkinData[key];
      }
    });

    const [newCheckin] = await db('wellness_checkins')
      .insert(checkinData)
      .returning('*');

    res.status(201).json({
      success: true,
      message: 'Wellness check-in logged successfully',
      data: newCheckin
    });

  } catch (error) {
    logger.error('Log wellness check-in error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get wellness check-ins
router.get('/checkins', authenticateToken, async (req, res) => {
  try {
    const { 
      startDate, 
      endDate, 
      limit = 50, 
      offset = 0 
    } = req.query;

    let query = db('wellness_checkins')
      .where({ user_id: req.user.id })
      .orderBy('checkin_date', 'desc')
      .limit(parseInt(limit))
      .offset(parseInt(offset));

    if (startDate) {
      query = query.where('checkin_date', '>=', startDate);
    }

    if (endDate) {
      query = query.where('checkin_date', '<=', endDate);
    }

    const checkins = await query;

    res.json({
      success: true,
      data: checkins
    });

  } catch (error) {
    logger.error('Get wellness check-ins error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Log sleep entry
router.post('/sleep', authenticateToken, [
  body('sleepDate').optional().isISO8601(),
  body('bedtime').optional().isISO8601(),
  body('wakeTime').optional().isISO8601(),
  body('totalSleepHours').optional().isFloat({ min: 0, max: 24 }),
  body('deepSleepHours').optional().isFloat({ min: 0, max: 24 }),
  body('remSleepHours').optional().isFloat({ min: 0, max: 24 }),
  body('lightSleepHours').optional().isFloat({ min: 0, max: 24 }),
  body('sleepQualityScore').optional().isInt({ min: 1, max: 10 }),
  body('sleepEfficiency').optional().isFloat({ min: 0, max: 100 }),
  body('awakeningsCount').optional().isInt({ min: 0 }),
  body('sleepData').optional().isObject()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      sleepDate,
      bedtime,
      wakeTime,
      totalSleepHours,
      deepSleepHours,
      remSleepHours,
      lightSleepHours,
      sleepQualityScore,
      sleepEfficiency,
      awakeningsCount,
      sleepData
    } = req.body;

    const sleepEntryData = {
      user_id: req.user.id,
      sleep_date: sleepDate ? new Date(sleepDate) : new Date(),
      bedtime: bedtime ? new Date(bedtime) : null,
      wake_time: wakeTime ? new Date(wakeTime) : null,
      total_sleep_hours: totalSleepHours,
      deep_sleep_hours: deepSleepHours,
      rem_sleep_hours: remSleepHours,
      light_sleep_hours: lightSleepHours,
      sleep_quality_score: sleepQualityScore,
      sleep_efficiency: sleepEfficiency,
      awakenings_count: awakeningsCount,
      sleep_data: sleepData
    };

    // Remove undefined values
    Object.keys(sleepEntryData).forEach(key => {
      if (sleepEntryData[key] === undefined) {
        delete sleepEntryData[key];
      }
    });

    const [newSleepEntry] = await db('sleep_entries')
      .insert(sleepEntryData)
      .returning('*');

    res.status(201).json({
      success: true,
      message: 'Sleep entry logged successfully',
      data: newSleepEntry
    });

  } catch (error) {
    logger.error('Log sleep entry error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get sleep entries
router.get('/sleep', authenticateToken, async (req, res) => {
  try {
    const { 
      startDate, 
      endDate, 
      limit = 50, 
      offset = 0 
    } = req.query;

    let query = db('sleep_entries')
      .where({ user_id: req.user.id })
      .orderBy('sleep_date', 'desc')
      .limit(parseInt(limit))
      .offset(parseInt(offset));

    if (startDate) {
      query = query.where('sleep_date', '>=', startDate);
    }

    if (endDate) {
      query = query.where('sleep_date', '<=', endDate);
    }

    const sleepEntries = await query;

    res.json({
      success: true,
      data: sleepEntries
    });

  } catch (error) {
    logger.error('Get sleep entries error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get wellness summary
router.get('/summary', authenticateToken, async (req, res) => {
  try {
    const { timeRange = '7d' } = req.query;

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    
    switch (timeRange) {
      case '1d':
        startDate.setDate(endDate.getDate() - 1);
        break;
      case '7d':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(endDate.getDate() - 30);
        break;
      default:
        startDate.setDate(endDate.getDate() - 7);
    }

    // Get wellness summary data
    const [
      wellnessAverages,
      sleepAverages,
      recentCheckins,
      recentSleep
    ] = await Promise.all([
      // Wellness check-in averages
      db('wellness_checkins')
        .where({ user_id: req.user.id })
        .whereBetween('checkin_date', [startDate, endDate])
        .select(
          db.raw('AVG(energy_level) as avg_energy'),
          db.raw('AVG(mood_score) as avg_mood'),
          db.raw('AVG(stress_level) as avg_stress'),
          db.raw('AVG(focus_score) as avg_focus'),
          db.raw('AVG(motivation_level) as avg_motivation'),
          db.raw('AVG(sleep_quality) as avg_sleep_quality'),
          db.raw('AVG(hydration_level) as avg_hydration')
        )
        .first(),

      // Sleep averages
      db('sleep_entries')
        .where({ user_id: req.user.id })
        .whereBetween('sleep_date', [startDate, endDate])
        .select(
          db.raw('AVG(total_sleep_hours) as avg_total_sleep'),
          db.raw('AVG(deep_sleep_hours) as avg_deep_sleep'),
          db.raw('AVG(rem_sleep_hours) as avg_rem_sleep'),
          db.raw('AVG(light_sleep_hours) as avg_light_sleep'),
          db.raw('AVG(sleep_quality_score) as avg_sleep_quality'),
          db.raw('AVG(sleep_efficiency) as avg_sleep_efficiency'),
          db.raw('AVG(awakenings_count) as avg_awakenings')
        )
        .first(),

      // Recent wellness check-ins
      db('wellness_checkins')
        .where({ user_id: req.user.id })
        .whereBetween('checkin_date', [startDate, endDate])
        .orderBy('checkin_date', 'desc')
        .limit(7),

      // Recent sleep entries
      db('sleep_entries')
        .where({ user_id: req.user.id })
        .whereBetween('sleep_date', [startDate, endDate])
        .orderBy('sleep_date', 'desc')
        .limit(7)
    ]);

    res.json({
      success: true,
      data: {
        time_range: { start: startDate, end: endDate },
        wellness_averages: {
          energy: parseFloat(wellnessAverages.avg_energy) || 0,
          mood: parseFloat(wellnessAverages.avg_mood) || 0,
          stress: parseFloat(wellnessAverages.avg_stress) || 0,
          focus: parseFloat(wellnessAverages.avg_focus) || 0,
          motivation: parseFloat(wellnessAverages.avg_motivation) || 0,
          sleep_quality: parseFloat(wellnessAverages.avg_sleep_quality) || 0,
          hydration: parseFloat(wellnessAverages.avg_hydration) || 0
        },
        sleep_averages: {
          total_hours: parseFloat(sleepAverages.avg_total_sleep) || 0,
          deep_sleep_hours: parseFloat(sleepAverages.avg_deep_sleep) || 0,
          rem_sleep_hours: parseFloat(sleepAverages.avg_rem_sleep) || 0,
          light_sleep_hours: parseFloat(sleepAverages.avg_light_sleep) || 0,
          quality_score: parseFloat(sleepAverages.avg_sleep_quality) || 0,
          efficiency: parseFloat(sleepAverages.avg_sleep_efficiency) || 0,
          awakenings: parseFloat(sleepAverages.avg_awakenings) || 0
        },
        recent_checkins: recentCheckins,
        recent_sleep: recentSleep
      }
    });

  } catch (error) {
    logger.error('Get wellness summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get wellness trends
router.get('/trends', authenticateToken, async (req, res) => {
  try {
    const { timeRange = '30d', metric } = req.query;

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    
    switch (timeRange) {
      case '7d':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(endDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(endDate.getDate() - 90);
        break;
      default:
        startDate.setDate(endDate.getDate() - 30);
    }

    let trendsData = {};

    if (!metric || metric === 'wellness') {
      // Get daily wellness trends
      const wellnessTrends = await db('wellness_checkins')
        .where({ user_id: req.user.id })
        .whereBetween('checkin_date', [startDate, endDate])
        .select(
          'checkin_date',
          db.raw('AVG(energy_level) as energy'),
          db.raw('AVG(mood_score) as mood'),
          db.raw('AVG(stress_level) as stress'),
          db.raw('AVG(focus_score) as focus'),
          db.raw('AVG(motivation_level) as motivation')
        )
        .groupBy('checkin_date')
        .orderBy('checkin_date', 'asc');

      trendsData.wellness = wellnessTrends;
    }

    if (!metric || metric === 'sleep') {
      // Get daily sleep trends
      const sleepTrends = await db('sleep_entries')
        .where({ user_id: req.user.id })
        .whereBetween('sleep_date', [startDate, endDate])
        .select(
          'sleep_date',
          db.raw('AVG(total_sleep_hours) as total_hours'),
          db.raw('AVG(deep_sleep_hours) as deep_sleep'),
          db.raw('AVG(rem_sleep_hours) as rem_sleep'),
          db.raw('AVG(sleep_quality_score) as quality_score'),
          db.raw('AVG(sleep_efficiency) as efficiency')
        )
        .groupBy('sleep_date')
        .orderBy('sleep_date', 'asc');

      trendsData.sleep = sleepTrends;
    }

    res.json({
      success: true,
      data: {
        time_range: { start: startDate, end: endDate },
        trends: trendsData
      }
    });

  } catch (error) {
    logger.error('Get wellness trends error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
