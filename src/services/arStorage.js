// src/services/arStorage.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import RNFS from 'react-native-fs';

const MODELS_DIR = `${RNFS.DocumentDirectoryPath}/ar-models`;

/**
 * Initialize storage directory
 */
export const initStorage = async () => {
  try {
    const exists = await RNFS.exists(MODELS_DIR);
    if (!exists) {
      await RNFS.mkdir(MODELS_DIR);
      console.log('✅ AR models directory created');
    }
  } catch (error) {
    console.error('initStorage error:', error);
  }
};

/**
 * Get locally cached model
 * @param {string} project
 * @param {string} learningObject
 * @returns {Promise<string|null>} - File path or null
 */
export const getLocalModel = async (project, learningObject) => {
  try {
    const modelKey = `${project}-${learningObject}`;
    const filePath = `${MODELS_DIR}/${modelKey}.glb`;

    const exists = await RNFS.exists(filePath);
    if (exists) {
      console.log('✅ Found local model:', modelKey);
      return `file://${filePath}`;
    }

    return null;
  } catch (error) {
    console.error('getLocalModel error:', error);
    return null;
  }
};

/**
 * Download and cache model locally
 * @param {string} project
 * @param {string} learningObject
 * @param {string} modelUrl
 * @returns {Promise<string|null>} - Local file path
 */
export const downloadToLocal = async (project, learningObject, modelUrl) => {
  try {
    const modelKey = `${project}-${learningObject}`;
    const filePath = `${MODELS_DIR}/${modelKey}.glb`;

    // Check if already exists
    const exists = await RNFS.exists(filePath);
    if (exists) {
      console.log('Model already cached locally');
      return `file://${filePath}`;
    }

    // Download model
    console.log('Downloading model:', modelUrl);
    const downloadResult = await RNFS.downloadFile({
      fromUrl: modelUrl,
      toFile: filePath,
    }).promise;

    if (downloadResult.statusCode === 200) {
      console.log('✅ Model downloaded and cached');
      // Store metadata
      await AsyncStorage.setItem(
        `ar-model-${modelKey}`,
        JSON.stringify({
          project,
          learningObject,
          filePath,
          downloadedAt: new Date().toISOString(),
        })
      );
      return `file://${filePath}`;
    }

    throw new Error('Download failed');
  } catch (error) {
    console.error('downloadToLocal error:', error);
    return null;
  }
};

/**
 * Get learning object data with smart caching
 * @param {string} project
 * @param {string} learningObject
 * @returns {Promise<Object>}
 */
export const getLearningObjectData = async (project, learningObject, apiCall) => {
  try {
    await initStorage();

    // 1. Try local cache first
    const localModel = await getLocalModel(project, learningObject);
    if (localModel) {
      return {
        modelUrl: localModel,
        source: 'local',
        title: learningObject,
      };
    }

    // 2. Fetch from API
    const apiResult = await apiCall(project, learningObject);
    if (!apiResult || apiResult.error) {
      throw new Error('Failed to fetch from API');
    }

    const remoteModelUrl = apiResult.files?.models?.[0]?.url;
    if (!remoteModelUrl) {
      throw new Error('No model URL in API response');
    }

    // 3. Download for next time (async, don't wait)
    downloadToLocal(project, learningObject, remoteModelUrl).catch(err =>
      console.error('Background download failed:', err)
    );

    return {
      modelUrl: remoteModelUrl,
      source: 'remote',
      title: learningObject,
    };
  } catch (error) {
    console.error('getLearningObjectData error:', error);
    throw error;
  }
};

/**
 * Clear all cached models
 */
export const clearCache = async () => {
  try {
    await RNFS.unlink(MODELS_DIR);
    await RNFS.mkdir(MODELS_DIR);
    console.log('✅ Cache cleared');
  } catch (error) {
    console.error('clearCache error:', error);
  }
};
