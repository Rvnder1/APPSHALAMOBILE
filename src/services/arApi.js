// src/services/arApi.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import RNFS from 'react-native-fs';

const BACKEND_URL = 'https://your-backend-url.com'; // Replace with your backend

/**
 * Scans marker image and returns learning object info
 * @param {string} imageBase64 - Base64 encoded image
 * @returns {Promise<Object>}
 */
export const scanMarker = async (imageBase64) => {
  try {
    const correctedImage = imageBase64.startsWith('data:image/')
      ? imageBase64.split(',')[1]
      : imageBase64;

    const response = await fetch(`${BACKEND_URL}/api/marker`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: correctedImage }),
    });

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('scanMarker error:', error);
    return { success: false, error: 'Scanning failed' };
  }
};

/**
 * Scans word/text image
 * @param {string} imageBase64 - Base64 encoded image
 * @returns {Promise<Object>}
 */
export const scanWord = async (imageBase64) => {
  try {
    const correctedImage = imageBase64.startsWith('data:image/')
      ? imageBase64.split(',')[1]
      : imageBase64;

    const response = await fetch(`${BACKEND_URL}/api/word`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: correctedImage }),
    });

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('scanWord error:', error);
    return { success: false, error: 'Scanning failed' };
  }
};

/**
 * Combined scanner (tries marker first, then word)
 * @param {string} imageBase64
 * @returns {Promise<Object>}
 */
export const scanImage = async (imageBase64) => {
  try {
    // Try marker first
    const markerResult = await scanMarker(imageBase64);
    if (markerResult && !markerResult.error) {
      return {
        success: true,
        type: 'marker',
        projectName: markerResult.projectName,
        learningObjectName: markerResult.learningObjectName,
      };
    }

    // Try word scanning
    const wordResult = await scanWord(imageBase64);
    if (wordResult && !wordResult.error) {
      return {
        success: true,
        type: 'word',
        projectName: wordResult.projectName,
        learningObjectName: wordResult.learningObjectName,
      };
    }

    return {
      success: false,
      error: 'Not Found',
      message: 'No matching marker or word found',
    };
  } catch (error) {
    console.error('scanImage error:', error);
    return { success: false, error: 'Scanning failed' };
  }
};

/**
 * Fetches learning object from backend
 * @param {string} project
 * @param {string} learningObject
 * @returns {Promise<Object>}
 */
export const getLearningObject = async (project, learningObject) => {
  try {
    const response = await fetch(
      `${BACKEND_URL}/api/learning-object?project=${project}&learningObject=${learningObject}`
    );
    const result = await response.json();
    return result;
  } catch (error) {
    console.error('getLearningObject error:', error);
    return null;
  }
};
