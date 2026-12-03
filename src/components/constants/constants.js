const fps = 40

export const constants = {
    FPS: fps,
    timeInterval: 1000 / fps,
    minAge: 18,
    maxAge: 99,
    minWeight: 10,
    maxWeight: 199,
    minHeight: 100,
    maxHeight: 299,
    emailRegex: /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
    passwordRegex: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,24}$/gm,
    visibilityThreshold: 0.5,
    minPosePresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
    minPoseDetectionConfidence: 0.5,
    modelToUse: 'BLAZEPOSE',
    blazeposeModel: 'heavy',
    sitekey: 'de82cca8-10f8-4d9c-a8ce-083aba829c16',
    captchaEnabled: false
}