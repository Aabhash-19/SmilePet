export interface SmileMetrics {
  smileScore: number;          // 0 to 10
  mouthCurvature: number;      // 0 to 10
  mouthWidth: number;          // 0 to 10
  symmetry: number;            // 0 to 10
  cheekMovement: number;       // 0 to 10
  eyeExpression: number;       // 0 to 10
  confidence: number;          // 0 to 10
}

interface Point {
  x: number;
  y: number;
  z: number;
}

function dist(p1: Point, p2: Point): number {
  return Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2 + (p1.z - p2.z) ** 2);
}

export function calculateSmile(landmarks: Point[]): SmileMetrics {
  if (!landmarks || landmarks.length < 468) {
    return {
      smileScore: 0,
      mouthCurvature: 0,
      mouthWidth: 0,
      symmetry: 0,
      cheekMovement: 0,
      eyeExpression: 0,
      confidence: 0,
    };
  }

  // Key landmark indices mapping in MediaPipe Face Mesh:
  // 33: Left eye outer corner, 263: Right eye outer corner
  // 4: Nose tip, 6: Nose bridge center
  // 61: Left mouth corner, 291: Right mouth corner
  // 0: Top lip center, 17: Bottom lip center
  // 159: Left eye top lid, 145: Left eye bottom lid
  // 386: Right eye top lid, 374: Right eye bottom lid
  // 50: Left cheek elevation point, 280: Right cheek elevation point
  // 168: Forehead center / glabella (useful for eye baseline)

  const leftEyeOuter = landmarks[33];
  const rightEyeOuter = landmarks[263];
  const noseTip = landmarks[4];
  const noseBridge = landmarks[6];
  const leftMouthCorner = landmarks[61];
  const rightMouthCorner = landmarks[291];
  const topLipCenter = landmarks[0];
  const bottomMouthCenter = landmarks[17];
  
  const leftEyeTop = landmarks[159];
  const leftEyeBottom = landmarks[145];
  const rightEyeTop = landmarks[386];
  const rightEyeBottom = landmarks[374];
  
  const leftCheek = landmarks[50];
  const rightCheek = landmarks[280];

  // 1. Eye Distance (Normalization Baseline)
  const eyeDist = dist(leftEyeOuter, rightEyeOuter);
  if (eyeDist === 0) {
    return {
      smileScore: 0,
      mouthCurvature: 0,
      mouthWidth: 0,
      symmetry: 0,
      cheekMovement: 0,
      eyeExpression: 0,
      confidence: 0,
    };
  }

  // 2. Mouth Width Score
  // Width increases during smile. Normal width is ~0.45 - 0.55 of eye distance.
  // Smile width stretches up to 0.75 - 0.85 of eye distance.
  const rawMouthWidth = dist(leftMouthCorner, rightMouthCorner) / eyeDist;
  // Map raw width [0.48, 0.78] to [0, 10]
  const widthScore = Math.min(10, Math.max(0, ((rawMouthWidth - 0.48) / 0.3) * 10));

  // 3. Mouth Curvature Score
  // Corners pull UP (smaller Y) relative to the lip center.
  // In a straight face, corners are below or level with center. In a smile, they curve above.
  const mouthCenterY = (topLipCenter.y + bottomMouthCenter.y) / 2;
  const cornersY = (leftMouthCorner.y + rightMouthCorner.y) / 2;
  // Since screen coordinates have Y going downwards:
  // Smile Curvature = (mouthCenterY - cornersY) / eyeDist.
  // Neutral face: ~ -0.05 to 0.05. Smile: ~ 0.05 to 0.22.
  const rawCurvature = (mouthCenterY - cornersY) / eyeDist;
  // Map raw curvature [-0.02, 0.18] to [0, 10]
  const curvatureScore = Math.min(10, Math.max(0, ((rawCurvature + 0.02) / 0.2) * 10));

  // 4. Smile Symmetry Score
  // Compare left corner distance to nose with right corner distance to nose.
  const distLeft = dist(leftMouthCorner, noseTip);
  const distRight = dist(rightMouthCorner, noseTip);
  const maxDist = Math.max(distLeft, distRight);
  const rawSymmetry = maxDist > 0 ? 1.0 - Math.abs(distLeft - distRight) / maxDist : 1.0;
  // Map raw symmetry [0.85, 1.0] to [0, 10]
  const symmetryScore = Math.min(10, Math.max(0, ((rawSymmetry - 0.85) / 0.15) * 10));

  // 5. Cheek Movement Score
  // Cheeks rise (closer to eyes) when smiling.
  // Measure distance from cheeks (50, 280) to eye centers.
  const distLeftCheekEye = dist(leftCheek, leftEyeBottom) / eyeDist;
  const distRightCheekEye = dist(rightCheek, rightEyeBottom) / eyeDist;
  const avgCheekEye = (distLeftCheekEye + distRightCheekEye) / 2;
  // At rest, avgCheekEye is ~ 0.55 - 0.65. When smiling, it decreases to ~ 0.42 - 0.50.
  // Map raw cheek distance [0.62, 0.45] to [0, 10] (inverse relationship)
  const cheekScore = Math.min(10, Math.max(0, ((0.62 - avgCheekEye) / 0.17) * 10));

  // 6. Eye Expression Score (Duchenne Squint)
  // Eyes narrow when smiling. Measure upper to lower lid distance.
  const leftEyeHeight = dist(leftEyeTop, leftEyeBottom) / eyeDist;
  const rightEyeHeight = dist(rightEyeTop, rightEyeBottom) / eyeDist;
  const avgEyeHeight = (leftEyeHeight + rightEyeHeight) / 2;
  // At rest, eye height/eye distance ratio is ~ 0.18 - 0.24. When squinting/smiling, it is ~ 0.10 - 0.15.
  // Map eye narrowing [0.22, 0.12] to [0, 10] (inverse relationship)
  const eyeScore = Math.min(10, Math.max(0, ((0.22 - avgEyeHeight) / 0.10) * 10));

  // 7. Confidence Score (Standard Face Mesh Quality Check)
  // Let's measure how aligned the eyes/nose are, or verify face visibility.
  // If nose is centered relative to eyes, confidence is high.
  const noseToLeftEye = dist(noseBridge, leftEyeOuter);
  const noseToRightEye = dist(noseBridge, rightEyeOuter);
  const noseBalance = Math.min(noseToLeftEye, noseToRightEye) / Math.max(noseToLeftEye, noseToRightEye);
  const confidenceScore = Math.min(10, Math.max(0, noseBalance * 10));

  // 8. Final Smile Score (Weighted Combination)
  // Formula:
  // Curvature * 25% + Width * 20% + Symmetry * 20% + Cheek * 15% + Eye * 10% + Confidence * 10%
  const finalScore =
    curvatureScore * 0.25 +
    widthScore * 0.20 +
    symmetryScore * 0.20 +
    cheekScore * 0.15 +
    eyeScore * 0.10 +
    confidenceScore * 0.10;

  return {
    smileScore: parseFloat(finalScore.toFixed(1)),
    mouthCurvature: parseFloat(curvatureScore.toFixed(1)),
    mouthWidth: parseFloat(widthScore.toFixed(1)),
    symmetry: parseFloat(symmetryScore.toFixed(1)),
    cheekMovement: parseFloat(cheekScore.toFixed(1)),
    eyeExpression: parseFloat(eyeScore.toFixed(1)),
    confidence: parseFloat(confidenceScore.toFixed(1)),
  };
}
