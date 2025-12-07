// Simple logging and metadata export helper
// - Persists logs to AsyncStorage when available, falls back to in-memory.
// - Writes `app_logs.json` and `survey_metadata.json` to FileSystem.documentDirectory when expo-file-system is available,
//   so you can pull them from the device to your PC.

const LOGS_KEY = 'APP_LOGS';

let AsyncStorage = null;
try {
  // prefer the community AsyncStorage if installed
  AsyncStorage = require('@react-native-async-storage/async-storage').default;
} catch (e) {
  AsyncStorage = null;
}

let FileSystem = null;
try {
  FileSystem = require('expo-file-system');
} catch (e) {
  FileSystem = null;
}

let inMemoryLogs = [];

async function _readLogs() {
  if (AsyncStorage) {
    try {
      const raw = await AsyncStorage.getItem(LOGS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return inMemoryLogs;
    }
  }
  return inMemoryLogs;
}

async function _writeLogs(logs) {
  if (AsyncStorage) {
    try {
      await AsyncStorage.setItem(LOGS_KEY, JSON.stringify(logs));
    } catch (e) {
      // fall back to memory
      inMemoryLogs = logs;
    }
  } else {
    inMemoryLogs = logs;
  }

  if (FileSystem && FileSystem.documentDirectory) {
    try {
      const path = FileSystem.documentDirectory + 'app_logs.json';
      await FileSystem.writeAsStringAsync(path, JSON.stringify(logs, null, 2));
    } catch (e) {
      // ignore file write errors
    }
  }
}

async function logEvent(type, data = null) {
  const entry = { ts: new Date().toISOString(), type, data };
  try {
    const logs = await _readLogs();
    logs.push(entry);
    await _writeLogs(logs);
  } catch (e) {
    try { inMemoryLogs.push(entry); } catch (_) {}
  }
  return entry;
}

async function getLogs() {
  return await _readLogs();
}

async function clearLogs() {
  await _writeLogs([]);
  if (FileSystem && FileSystem.documentDirectory) {
    try {
      const path = FileSystem.documentDirectory + 'app_logs.json';
      await FileSystem.deleteAsync(path, { idempotent: true });
    } catch (e) {}
  }
}

async function exportMetadata(obj) {
  // obj: arbitrary object e.g. { surveyData, surveyCompleted }
  if (FileSystem && FileSystem.documentDirectory) {
    try {
      const path = FileSystem.documentDirectory + 'survey_metadata.json';
      const logs = await _readLogs();
      const payload = { exportedAt: new Date().toISOString(), metadata: obj, logs };
      await FileSystem.writeAsStringAsync(path, JSON.stringify(payload, null, 2));
      // also log the export
      await logEvent('export_metadata', { path, summary: { keys: Object.keys(obj || {}), logsCount: Array.isArray(logs) ? logs.length : 0 } });
      return path;
    } catch (e) {
      await logEvent('export_metadata_failed', { error: String(e) });
      return null;
    }
  }

  // fallback: persist metadata into AsyncStorage under SURVEY_METADATA_FILE
  try {
    if (AsyncStorage) {
      const logs = await _readLogs();
      await AsyncStorage.setItem('SURVEY_METADATA_FILE', JSON.stringify({ exportedAt: new Date().toISOString(), metadata: obj, logs }));
      await logEvent('export_metadata', { fallback: true, logsCount: Array.isArray(logs) ? logs.length : 0 });
    }
  } catch (e) {
    await logEvent('export_metadata_failed', { error: String(e) });
  }
  return null;
}

module.exports = { logEvent, getLogs, clearLogs, exportMetadata };
