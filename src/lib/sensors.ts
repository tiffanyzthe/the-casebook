// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// dnd-kit sensors for an iPad app. A finger has to press and hold briefly before a card lifts,
// so lists and pages still scroll with a normal swipe. A mouse or trackpad drags straight
// away, and the keyboard sensor stays where a screen offers keyboard re-ordering.
import {
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type KeyboardSensorOptions,
} from '@dnd-kit/core'

/** How long a finger rests on a card before it lifts (ms), and how far it may wander meanwhile. */
export const TOUCH_HOLD = { delay: 180, tolerance: 8 }

/** Pass keyboard options for screens that re-order from the keyboard, or `false` for none. */
export function useDragSensors(keyboard: KeyboardSensorOptions | false = false) {
  return useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: TOUCH_HOLD }),
    // useSensor needs a stable call count, so the keyboard sensor is always registered but
    // disabled (it never activates) when the screen doesn't want it.
    useSensor(KeyboardSensor, keyboard || { keyboardCodes: { start: [], cancel: [], end: [] } }),
  )
}
