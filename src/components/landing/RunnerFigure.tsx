"use client";

import { motion } from "framer-motion";

type RunnerFigureProps = {
  /** 0-1, offsets this runner's position in the gait cycle for a staggered group feel */
  phase?: number;
  /** relative speed multiplier */
  speed?: number;
  variant?: "a" | "b" | "c";
  className?: string;
  color?: string;
};

const cadence = 0.62; // seconds per full stride cycle at speed=1
const DEG = Math.PI / 180;

const SHOULDER = { x: 65, y: 54 };
const HIP = { x: 60, y: 100 };
const HEAD = { cx: 68, cy: 35, r: 15 };

const THIGH_LEN = 32;
const SHIN_LEN = 30;
const ARM_LEN = 28;
const FOOT_REACH = 10;

// One full stride, 8 evenly-spaced steps (9 points, last === first for a
// seamless loop): strike -> stance -> toe-off -> knee-fold recovery -> drive
// -> reach -> strike. Thigh: 0 = straight down, + = forward, - = back.
// Fold: 0 = leg straight, + = knee bent (heel lifts toward the glutes).
// Tuned closer to real running-gait capture data: a shorter, quicker stance
// phase and a higher heel-recovery fold so the swing leg reads as driven
// rather than dragged.
const THIGH: number[] = [20, 6, -10, -26, -34, -18, 10, 24, 20];
const FOLD: number[] = [8, 4, 2, 18, 68, 72, 45, 18, 8];
// Single-segment arm swing, phased to lead the opposite-side leg — slightly
// wider amplitude than the leg cycle reads more natural at running cadence.
const ARM: number[] = [-30, -14, 6, 24, 34, 24, 6, -18, -30];
// Non-uniform timing: stance is brisk, swing recovery lingers a touch —
// matches how a real stride actually spends its time, not a metronome.
const TIMES = [0, 0.09, 0.19, 0.32, 0.5, 0.64, 0.77, 0.9, 1];

function rotateCycle(cycle: number[], steps: number): number[] {
  const period = cycle.length - 1;
  const shifted = Array.from({ length: period }, (_, i) => cycle[(i + steps) % period]);
  return [...shifted, shifted[0]];
}

function buildLeg(hip: { x: number; y: number }, thighCycle: number[], foldCycle: number[]) {
  const kneeX: number[] = [];
  const kneeY: number[] = [];
  const ankleX: number[] = [];
  const ankleY: number[] = [];
  const footX: number[] = [];
  const footY: number[] = [];

  thighCycle.forEach((thighDeg, i) => {
    const thighRad = thighDeg * DEG;
    const kx = hip.x + THIGH_LEN * Math.sin(thighRad);
    const ky = hip.y + THIGH_LEN * Math.cos(thighRad);
    const ankleDeg = thighDeg - foldCycle[i];
    const ankleRad = ankleDeg * DEG;
    const ax = kx + SHIN_LEN * Math.sin(ankleRad);
    const ay = ky + SHIN_LEN * Math.cos(ankleRad);
    kneeX.push(kx);
    kneeY.push(ky);
    ankleX.push(ax);
    ankleY.push(ay);
    footX.push(ax + FOOT_REACH * Math.sin(ankleRad));
    footY.push(ay + FOOT_REACH * Math.cos(ankleRad));
  });

  return { kneeX, kneeY, ankleX, ankleY, footX, footY };
}

function buildArm(shoulder: { x: number; y: number }, armCycle: number[]) {
  const handX: number[] = [];
  const handY: number[] = [];
  armCycle.forEach((deg) => {
    const rad = deg * DEG;
    handX.push(shoulder.x + ARM_LEN * Math.sin(rad));
    handY.push(shoulder.y + ARM_LEN * Math.cos(rad));
  });
  return { handX, handY };
}

/**
 * A stylized running silhouette. Each keyframe is computed via forward
 * kinematics (hip -> knee -> ankle, shoulder -> hand) so joints stay
 * connected by construction, then handed to Framer Motion as literal
 * coordinate keyframes — cheaper and far less fiddly than nested rotating
 * groups with CSS transform-origins. `phase` staggers multiple figures into
 * a believable pack; the back leg/arm reuse the same cycle rotated by half a
 * stride rather than a hand-mirrored duplicate.
 */
export default function RunnerFigure({
  phase = 0,
  speed = 1,
  variant = "a",
  className,
  color = "currentColor",
}: RunnerFigureProps) {
  const dur = cadence / speed;
  const delay = -phase * dur;
  const ponytail = variant === "b";
  const cap = variant === "c";

  const frontLeg = buildLeg(HIP, THIGH, FOLD);
  const backLeg = buildLeg(HIP, rotateCycle(THIGH, 4), rotateCycle(FOLD, 4));
  const backArm = buildArm(SHOULDER, ARM);
  const frontArm = buildArm(SHOULDER, rotateCycle(ARM, 4));

  const transition = {
    duration: dur,
    repeat: Infinity,
    ease: "easeInOut" as const,
    delay,
    times: TIMES,
  };

  return (
    <svg viewBox="0 0 130 180" className={className} fill="none">
      {/* fixed ground shadow — stays put while the body bobs above it */}
      <motion.ellipse
        cx={62}
        cy={171}
        rx={26}
        ry={5}
        fill="black"
        animate={{ opacity: [0.22, 0.12, 0.14, 0.18, 0.22, 0.18, 0.14, 0.12, 0.22], scaleX: [1, 0.85, 0.82, 0.9, 1, 0.9, 0.82, 0.85, 1] }}
        transition={transition}
        style={{ transformOrigin: "62px 171px" }}
      />

      <motion.g
        style={{ originX: `${HIP.x}px`, originY: `${HIP.y}px` }}
        animate={{
          y: [0, -3, -6, -4, -1, -4, -6, -3, 0],
          rotate: [-8, -6, -4, -7, -10, -8, -5, -7, -8],
        }}
        transition={transition}
      >
        {/* back leg (thigh -> shin -> foot) */}
        <motion.line
          x1={HIP.x}
          y1={HIP.y}
          initial={{ x2: backLeg.kneeX[0], y2: backLeg.kneeY[0] }}
          animate={{ x2: backLeg.kneeX, y2: backLeg.kneeY }}
          transition={transition}
          stroke={color}
          strokeWidth={13}
          strokeLinecap="round"
          opacity={0.5}
        />
        <motion.circle
          initial={{ cx: backLeg.kneeX[0], cy: backLeg.kneeY[0] }}
          animate={{ cx: backLeg.kneeX, cy: backLeg.kneeY }}
          transition={transition}
          r={6.5}
          fill={color}
          opacity={0.5}
        />
        <motion.line
          initial={{ x1: backLeg.kneeX[0], y1: backLeg.kneeY[0], x2: backLeg.ankleX[0], y2: backLeg.ankleY[0] }}
          animate={{ x1: backLeg.kneeX, y1: backLeg.kneeY, x2: backLeg.ankleX, y2: backLeg.ankleY }}
          transition={transition}
          stroke={color}
          strokeWidth={9.5}
          strokeLinecap="round"
          opacity={0.5}
        />
        <motion.ellipse
          initial={{ cx: backLeg.footX[0], cy: backLeg.footY[0] }}
          animate={{ cx: backLeg.footX, cy: backLeg.footY }}
          transition={transition}
          rx={8.5}
          ry={4.2}
          fill={color}
          opacity={0.5}
        />

        {/* back arm — paired in-phase with the front leg */}
        <motion.line
          x1={SHOULDER.x}
          y1={SHOULDER.y}
          initial={{ x2: backArm.handX[0], y2: backArm.handY[0] }}
          animate={{ x2: backArm.handX, y2: backArm.handY }}
          transition={transition}
          stroke={color}
          strokeWidth={9.5}
          strokeLinecap="round"
          opacity={0.5}
        />
        <motion.circle
          initial={{ cx: backArm.handX[0], cy: backArm.handY[0] }}
          animate={{ cx: backArm.handX, cy: backArm.handY }}
          transition={transition}
          r={4.6}
          fill={color}
          opacity={0.5}
        />

        {/* torso + head */}
        <line
          x1={SHOULDER.x}
          y1={SHOULDER.y}
          x2={HIP.x}
          y2={HIP.y}
          stroke={color}
          strokeWidth={19}
          strokeLinecap="round"
        />
        <circle cx={HEAD.cx} cy={HEAD.cy} r={HEAD.r} fill={color} />
        {ponytail && (
          // Attaches at the back of the head (the runner faces +x, so the
          // occiput sits toward smaller x) and trails behind and below,
          // swinging gently with the stride — never crossing in front of
          // the face.
          <motion.path
            initial={{ d: "M55 24 Q42 30 45 48 Q46 58 40 64" }}
            animate={{
              d: [
                "M55 24 Q42 30 45 48 Q46 58 40 64",
                "M55 24 Q39 28 41 44 Q42 55 36 62",
                "M55 24 Q37 26 38 40 Q38 52 33 60",
                "M55 24 Q38 24 39 36 Q37 48 31 55",
                "M55 24 Q41 22 41 32 Q38 44 33 52",
                "M55 24 Q44 24 43 36 Q40 49 35 56",
                "M55 24 Q47 27 44 42 Q43 54 38 60",
                "M55 24 Q50 30 46 46 Q45 57 40 64",
                "M55 24 Q42 30 45 48 Q46 58 40 64",
              ],
            }}
            transition={transition}
            stroke={color}
            strokeWidth={6}
            strokeLinecap="round"
            fill="none"
          />
        )}
        {cap && (
          <>
            <path
              d="M54 27 A15 15 0 0 1 82 24"
              stroke={color}
              strokeWidth={4.5}
              strokeLinecap="round"
              opacity={0.75}
            />
            <path
              d="M78 27 Q90 27 91 33"
              stroke={color}
              strokeWidth={4.5}
              strokeLinecap="round"
              opacity={0.75}
            />
          </>
        )}

        {/* front leg (thigh -> shin -> foot) */}
        <motion.line
          x1={HIP.x}
          y1={HIP.y}
          initial={{ x2: frontLeg.kneeX[0], y2: frontLeg.kneeY[0] }}
          animate={{ x2: frontLeg.kneeX, y2: frontLeg.kneeY }}
          transition={transition}
          stroke={color}
          strokeWidth={13}
          strokeLinecap="round"
        />
        <motion.circle
          initial={{ cx: frontLeg.kneeX[0], cy: frontLeg.kneeY[0] }}
          animate={{ cx: frontLeg.kneeX, cy: frontLeg.kneeY }}
          transition={transition}
          r={6.5}
          fill={color}
        />
        <motion.line
          initial={{ x1: frontLeg.kneeX[0], y1: frontLeg.kneeY[0], x2: frontLeg.ankleX[0], y2: frontLeg.ankleY[0] }}
          animate={{ x1: frontLeg.kneeX, y1: frontLeg.kneeY, x2: frontLeg.ankleX, y2: frontLeg.ankleY }}
          transition={transition}
          stroke={color}
          strokeWidth={9.5}
          strokeLinecap="round"
        />
        <motion.ellipse
          initial={{ cx: frontLeg.footX[0], cy: frontLeg.footY[0] }}
          animate={{ cx: frontLeg.footX, cy: frontLeg.footY }}
          transition={transition}
          rx={8.5}
          ry={4.2}
          fill={color}
        />

        {/* front arm — paired in-phase with the back leg */}
        <motion.line
          x1={SHOULDER.x}
          y1={SHOULDER.y}
          initial={{ x2: frontArm.handX[0], y2: frontArm.handY[0] }}
          animate={{ x2: frontArm.handX, y2: frontArm.handY }}
          transition={transition}
          stroke={color}
          strokeWidth={9.5}
          strokeLinecap="round"
        />
        <motion.circle
          initial={{ cx: frontArm.handX[0], cy: frontArm.handY[0] }}
          animate={{ cx: frontArm.handX, cy: frontArm.handY }}
          transition={transition}
          r={4.6}
          fill={color}
        />
      </motion.g>
    </svg>
  );
}
