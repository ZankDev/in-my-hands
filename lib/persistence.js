let AsyncStorage;
try {
  // Try to require so bundlers that don't have the package won't crash immediately
  // (useful in dev before installing native dep).
  // eslint-disable-next-line global-require
  AsyncStorage = require('@react-native-async-storage/async-storage').default;
} catch (e) {
  console.warn('AsyncStorage not available, falling back to in-memory store');
  AsyncStorage = null;
}

const KEYS = {
  SURVEY_COMPLETED: 'inmyhands_survey_completed_v1',
  SURVEY_DATA: 'inmyhands_survey_data_v1',
  PENDING_SUBMISSIONS: 'inmyhands_pending_submissions_v1',
  CLEAN_START_AT: 'inmyhands_clean_start_v1',
  PREFERENCES: 'inmyhands_preferences_v1',
  COMMITMENT: 'inmyhands_commitment_v1',
  LESSON_PROGRESS: 'inmyhands_lesson_progress_v1',
  PERSONAL_BEST: 'inmyhands_personal_best_v1',
  RELAPSE_HISTORY: 'inmyhands_relapse_history_v1',
};

// In-memory fallback (not persistent across restarts)
const _memory = {};

export async function setSurveyCompleted(value = true) {
  try {
    if (AsyncStorage) {
      await AsyncStorage.setItem(KEYS.SURVEY_COMPLETED, value ? '1' : '0');
    } else {
      _memory[KEYS.SURVEY_COMPLETED] = value ? '1' : '0';
    }
  } catch (e) {
    console.warn('setSurveyCompleted error', e?.message || e);
  }
}

export async function isSurveyCompleted() {
  try {
    if (AsyncStorage) {
      const v = await AsyncStorage.getItem(KEYS.SURVEY_COMPLETED);
      return v === '1';
    }
    return _memory[KEYS.SURVEY_COMPLETED] === '1';
  } catch (e) {
    console.warn('isSurveyCompleted error', e?.message || e);
    return false;
  }
}

export async function clearSurveyCompleted() {
  try {
    if (AsyncStorage) {
      await AsyncStorage.removeItem(KEYS.SURVEY_COMPLETED);
    } else {
      delete _memory[KEYS.SURVEY_COMPLETED];
    }
  } catch (e) {
    console.warn('clearSurveyCompleted error', e?.message || e);
  }
}

export async function setSurveyData(obj) {
  try {
    const s = JSON.stringify(obj || {});
    if (AsyncStorage) {
      await AsyncStorage.setItem(KEYS.SURVEY_DATA, s);
    } else {
      _memory[KEYS.SURVEY_DATA] = s;
    }
  } catch (e) {
    console.warn('setSurveyData error', e?.message || e);
  }
}

export async function getSurveyData() {
  try {
    let s;
    if (AsyncStorage) {
      s = await AsyncStorage.getItem(KEYS.SURVEY_DATA);
    } else {
      s = _memory[KEYS.SURVEY_DATA];
    }
    if (!s) return null;
    return JSON.parse(s);
  } catch (e) {
    console.warn('getSurveyData error', e?.message || e);
    return null;
  }
}

export async function clearSurveyData() {
  try {
    if (AsyncStorage) {
      await AsyncStorage.removeItem(KEYS.SURVEY_DATA);
    } else {
      delete _memory[KEYS.SURVEY_DATA];
    }
  } catch (e) {
    console.warn('clearSurveyData error', e?.message || e);
  }
}

export async function pushPendingSubmission(obj) {
  try {
    const list = (await getPendingSubmissions()) || [];
    list.push(obj);
    const s = JSON.stringify(list);
    if (AsyncStorage) {
      await AsyncStorage.setItem(KEYS.PENDING_SUBMISSIONS, s);
    } else {
      _memory[KEYS.PENDING_SUBMISSIONS] = s;
    }
  } catch (e) {
    console.warn('pushPendingSubmission error', e?.message || e);
  }
}

export async function getPendingSubmissions() {
  try {
    let s;
    if (AsyncStorage) {
      s = await AsyncStorage.getItem(KEYS.PENDING_SUBMISSIONS);
    } else {
      s = _memory[KEYS.PENDING_SUBMISSIONS];
    }
    if (!s) return [];
    return JSON.parse(s);
  } catch (e) {
    console.warn('getPendingSubmissions error', e?.message || e);
    return [];
  }
}

export async function replacePendingSubmissions(list) {
  try {
    const s = JSON.stringify(list || []);
    if (AsyncStorage) {
      await AsyncStorage.setItem(KEYS.PENDING_SUBMISSIONS, s);
    } else {
      _memory[KEYS.PENDING_SUBMISSIONS] = s;
    }
  } catch (e) {
    console.warn('replacePendingSubmissions error', e?.message || e);
  }
}

export async function setCleanStart(value) {
  try {
    const iso = value instanceof Date ? value.toISOString() : value;
    if (!iso) return;
    if (AsyncStorage) {
      await AsyncStorage.setItem(KEYS.CLEAN_START_AT, iso);
    } else {
      _memory[KEYS.CLEAN_START_AT] = iso;
    }
  } catch (e) {
    console.warn('setCleanStart error', e?.message || e);
  }
}

export async function getCleanStart() {
  try {
    if (AsyncStorage) {
      return await AsyncStorage.getItem(KEYS.CLEAN_START_AT);
    }
    return _memory[KEYS.CLEAN_START_AT] || null;
  } catch (e) {
    console.warn('getCleanStart error', e?.message || e);
    return null;
  }
}

export async function savePreferences(obj = {}) {
  try {
    const s = JSON.stringify(obj || {});
    if (AsyncStorage) {
      await AsyncStorage.setItem(KEYS.PREFERENCES, s);
    } else {
      _memory[KEYS.PREFERENCES] = s;
    }
  } catch (e) {
    console.warn('savePreferences error', e?.message || e);
  }
}

export async function getPreferences() {
  try {
    let s;
    if (AsyncStorage) {
      s = await AsyncStorage.getItem(KEYS.PREFERENCES);
    } else {
      s = _memory[KEYS.PREFERENCES];
    }
    if (!s) return {};
    return JSON.parse(s);
  } catch (e) {
    console.warn('getPreferences error', e?.message || e);
    return {};
  }
}

export async function saveCommitment(text) {
  try {
    const data = {
      text,
      createdAt: new Date().toISOString(),
    };
    const s = JSON.stringify(data);
    if (AsyncStorage) {
      await AsyncStorage.setItem(KEYS.COMMITMENT, s);
    } else {
      _memory[KEYS.COMMITMENT] = s;
    }
  } catch (e) {
    console.warn('saveCommitment error', e?.message || e);
  }
}

export async function getCommitment() {
  try {
    let s;
    if (AsyncStorage) {
      s = await AsyncStorage.getItem(KEYS.COMMITMENT);
    } else {
      s = _memory[KEYS.COMMITMENT];
    }
    if (!s) return null;
    return JSON.parse(s);
  } catch (e) {
    console.warn('getCommitment error', e?.message || e);
    return null;
  }
}

export async function saveLessonProgress(stageId, lessonId, completed = true) {
  try {
    const progress = (await getLessonProgress()) || {};
    if (!progress[stageId]) progress[stageId] = {};
    progress[stageId][lessonId] = {
      completed,
      completedAt: new Date().toISOString(),
    };
    const s = JSON.stringify(progress);
    if (AsyncStorage) {
      await AsyncStorage.setItem(KEYS.LESSON_PROGRESS, s);
    } else {
      _memory[KEYS.LESSON_PROGRESS] = s;
    }

    // Sync to Supabase
    try {
      const { syncLessonProgressToSupabase } = require('./lessonSync');
      await syncLessonProgressToSupabase(stageId, lessonId, completed);
    } catch (e) {
      console.warn('Failed to sync to Supabase:', e);
    }
  } catch (e) {
    console.warn('saveLessonProgress error', e?.message || e);
  }
}

export async function getLessonProgress() {
  try {
    let s;
    if (AsyncStorage) {
      s = await AsyncStorage.getItem(KEYS.LESSON_PROGRESS);
    } else {
      s = _memory[KEYS.LESSON_PROGRESS];
    }
    
    let localProgress = {};
    if (s) {
      localProgress = JSON.parse(s);
    }

    // Try to fetch from Supabase and merge
    try {
      const { fetchLessonProgressFromSupabase } = require('./lessonSync');
      const supabaseProgress = await fetchLessonProgressFromSupabase();
      
      if (supabaseProgress) {
        // Merge Supabase data with local data (Supabase takes priority)
        Object.keys(supabaseProgress).forEach((stageId) => {
          if (!localProgress[stageId]) localProgress[stageId] = {};
          Object.keys(supabaseProgress[stageId]).forEach((lessonId) => {
            localProgress[stageId][lessonId] = supabaseProgress[stageId][lessonId];
          });
        });
      }
    } catch (e) {
      console.warn('Failed to fetch from Supabase, using local only:', e);
    }

    return localProgress;
  } catch (e) {
    console.warn('getLessonProgress error', e?.message || e);
    return {};
  }
}

export async function setPersonalBest(days) {
  try {
    if (AsyncStorage) {
      await AsyncStorage.setItem(KEYS.PERSONAL_BEST, days.toString());
    } else {
      _memory[KEYS.PERSONAL_BEST] = days.toString();
    }
  } catch (e) {
    console.warn('setPersonalBest error', e?.message || e);
  }
}

export async function getPersonalBest() {
  try {
    let value;
    if (AsyncStorage) {
      value = await AsyncStorage.getItem(KEYS.PERSONAL_BEST);
    } else {
      value = _memory[KEYS.PERSONAL_BEST];
    }
    return value ? parseInt(value, 10) : 0;
  } catch (e) {
    console.warn('getPersonalBest error', e?.message || e);
    return 0;
  }
}

export async function recordRelapse(currentStreak) {
  try {
    const history = await getRelapseHistory();
    const newRecord = {
      date: new Date().toISOString(),
      streakLength: currentStreak,
    };
    history.push(newRecord);
    
    const s = JSON.stringify(history);
    if (AsyncStorage) {
      await AsyncStorage.setItem(KEYS.RELAPSE_HISTORY, s);
    } else {
      _memory[KEYS.RELAPSE_HISTORY] = s;
    }
  } catch (e) {
    console.warn('recordRelapse error', e?.message || e);
  }
}

export async function getRelapseHistory() {
  try {
    let s;
    if (AsyncStorage) {
      s = await AsyncStorage.getItem(KEYS.RELAPSE_HISTORY);
    } else {
      s = _memory[KEYS.RELAPSE_HISTORY];
    }
    if (!s) return [];
    return JSON.parse(s);
  } catch (e) {
    console.warn('getRelapseHistory error', e?.message || e);
    return [];
  }
}

