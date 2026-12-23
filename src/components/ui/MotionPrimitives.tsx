"use client";

import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";

export const FINE_ART_EASE: [number, number, number, number] = [
  0.22, 1, 0.36, 1,
];

interface MotionBoxProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

function motionDuration(reduceMotion: boolean | null, duration: number): number {
  return reduceMotion ? 0 : duration;
}

export function FadeIn({ children, className, delay = 0 }: MotionBoxProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: motionDuration(reduceMotion, 0.7),
        delay: reduceMotion ? 0 : delay,
        ease: FINE_ART_EASE,
      }}
    >
      {children}
    </motion.div>
  );
}

export function Stagger({ children, className }: MotionBoxProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: reduceMotion ? 0 : 0.08,
            delayChildren: reduceMotion ? 0 : 0.06,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: MotionBoxProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      variants={{
        hidden: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: motionDuration(reduceMotion, 0.65),
            ease: FINE_ART_EASE,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

interface ModalMotionProps {
  children: ReactNode;
  className?: string;
}

export function ModalBackdropMotion({ children, className }: ModalMotionProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduceMotion ? undefined : { opacity: 0 }}
      transition={{
        duration: motionDuration(reduceMotion, 0.28),
        ease: FINE_ART_EASE,
      }}
    >
      {children}
    </motion.div>
  );
}

export function ModalPanelMotion({ children, className }: ModalMotionProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
      transition={{
        duration: motionDuration(reduceMotion, 0.38),
        ease: FINE_ART_EASE,
      }}
    >
      {children}
    </motion.div>
  );
}

interface InteractiveMotionProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
}

export function InteractiveMotion({
  children,
  className,
  ...props
}: InteractiveMotionProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      whileHover={reduceMotion ? undefined : { y: -1 }}
      whileTap={reduceMotion ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.28, ease: FINE_ART_EASE }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
