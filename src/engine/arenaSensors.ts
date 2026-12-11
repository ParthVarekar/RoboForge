import type { CircuitAnalysis } from './circuit';
import type { StudioProject } from '../schema/projectSchema';

/** A TCRT5000 on the build, with where it sits relative to the chassis (metres, forward = driving direction). */
export interface LineSensorMount {
  componentId: string;
  label: string;
  rightM: number;
  forwardM: number;
  doGpio: number | null;
  aoGpio: number | null;
  powered: boolean;
}

/**
 * The line sensors on the build and their mounting offsets. The bench is in centimetres with the front of the
 * vehicle towards -Z; offsets are taken from the chassis (or frame), the part the arena centres the vehicle on.
 */
export function lineSensorMounts(project: Pick<StudioProject, 'components'>, analysis: Pick<CircuitAnalysis, 'sensors'>): LineSensorMount[] {
  const chassis = project.components.find((c) => c.kind.startsWith('chassis') || c.kind.startsWith('frame'));
  return analysis.sensors.lineSensors.map((sensor) => {
    const placed = project.components.find((c) => c.id === sensor.componentId);
    return {
      componentId: sensor.componentId,
      label: placed?.label ?? sensor.componentId,
      rightM: placed && chassis ? (placed.position[0] - chassis.position[0]) / 100 : 0,
      forwardM: placed && chassis ? -(placed.position[2] - chassis.position[2]) / 100 : 0,
      doGpio: sensor.doGpio,
      aoGpio: sensor.aoGpio,
      powered: sensor.powered,
    };
  });
}
