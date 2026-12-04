import { FilesetResolver, PoseLandmarker } from "@mediapipe/tasks-vision";
import { BaseWorker } from './base_worker'
import {constants} from '../constants/constants';

class BlazePoseWorker extends BaseWorker {
  constructor() {
    super();
  }

  async initializeTask() {
    console.log('initializeTask before vision init!')
    const vision = await FilesetResolver.forVisionTasks(
                "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm"
            );
    const response = await fetch(vision.wasmLoaderPath);
    eval?.(await response.text());
    delete vision.wasmLoaderPath;
    console.log('initializeTask before taskInstance init!');
    const modelAssetPath = (() => {
      switch (constants.blazeposeModel) {
        case 'full':
          return '/models/pose_landmarker_full.task';
        case 'heavy':
          return 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_heavy/float16/1/pose_landmarker_heavy.task';
        default:
          return '/models/pose_landmarker_full.task';
      }
    })();
    try {
      this.taskInstance = await PoseLandmarker.createFromOptions(
                vision,
                {
                baseOptions: {
                    modelAssetPath: modelAssetPath,
                    delegate: "GPU"
                },
                runningMode: 'VIDEO',
                numPoses: 1,
                minPosePresenceConfidence: constants.minPosePresenceConfidence,
                minTrackingConfidence: constants.minTrackingConfidence,
                minPoseDetectionConfidence: constants.minPoseDetectionConfidence
                }
            );
      console.log('Model mounted on GPU!');
    }
    catch (error) {
      console.warn('Could not delegate to GPU on device');
      this.taskInstance = await PoseLandmarker.createFromOptions(
                vision,
                {
                baseOptions: {
                    modelAssetPath: modelAssetPath,
                    delegate: "CPU"
                },
                runningMode: 'VIDEO',
                numPoses: 1,
                minPosePresenceConfidence: constants.minPosePresenceConfidence,
                minTrackingConfidence: constants.minTrackingConfidence,
                minPoseDetectionConfidence: constants.minPoseDetectionConfidence
                }
            );
    }
    
    console.log('initializeTask after taskInstance init!')
  }

  handleCustomMessage(data) {
    const { type } = data;
    if (type == 'DETECT_POSE') {
      try {
        const {vidBitmap} = data;
        const {inferenceTime, timestamp, result} = this.detectStream(vidBitmap)
        if (result.landmarks.length == 0) {
          self.postMessage({type: 'DETECT_NO_POSE'});
        }
        else {
          self.postMessage({type: 'DETECT_RESULT', inferenceTime: inferenceTime,
          timestamp: timestamp, result: result});
        } 
      }
      catch (err) {
        console.error('Worker detection error: ', err);
        self.postMessage({ type: 'DETECT_ERROR', error: err.message || 'Detection failed' });
      }
    }
  }

  detectStream(vidBitmap) {
    const timestamp = performance.now();

    const poseLandmarkerResult = this.taskInstance.detectForVideo(vidBitmap, timestamp);
    vidBitmap.close();
    const inferenceTime = performance.now() - timestamp;
    return { inferenceTime: inferenceTime, timestamp: timestamp, result: poseLandmarkerResult };
  }
}

export default new BlazePoseWorker();