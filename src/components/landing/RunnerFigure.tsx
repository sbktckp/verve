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

const cadence = 0.72; // seconds per full stride cycle at speed=1
const DEG = Math.PI / 180;

const SHOULDER = { x: 65, y: 54 };
const HIP = { x: 60, y: 100 };
const HEAD = { cx: 68, cy: 35, r: 15 };

const THIGH_LEN = 32;
const SHIN_LEN = 30;
const ARM_LEN = 28;
const FOOT_REACH = 9;

// One full stride, 8 evenly-spaced steps (9 points, last === first for a
// seamless loop): strike -> stance -> toe-off -> knee-fold recovery -> drive
// -> reach -> strike. Thigh: 0 = straight down, + = forward, - = back.
// Fold: 0 = leg straight, + = knee bent (heel lifts toward the glutes).
const THIGH: number[] = [22, 10, -6, -24, -30, -14, 14, 26, 22];
const FOLD: number[] = [6, 2, 0, 10, 50, 55, 35, 15, 6];
// Single-segment arm swing, phased to lead the opposite-side leg.
const ARM: number[] = [-24, -10, 6, 20, 28, 20, 6, -14, -24];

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

  const transition = { duration: dur, repeat: Infinity, ease: "easeInOut" as const, delay };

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
        style={{ rotate: -5, originX: `${HIP.x}px`, originY: `${HIP.y}px` }}
        animate={{ y: [0, -3, -6, -4, -1, -4, -6, -3, 0] }}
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
          <path d="M80 30 Q96 24 92 46" stroke={color} strokeWidth={6.5} strokeLinecap="round" />
        )}
        {cap && (
          <path
            d="M56 26 A15 15 0 0 1 84 30"
            stroke={color}
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.7}
          />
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
