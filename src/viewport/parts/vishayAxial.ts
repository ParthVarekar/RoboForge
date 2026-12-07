import { CylinderGeometry, Mesh } from 'three';
import { AXIAL_KINDS, axialFinish, getAxialVariant } from '../../catalog/vishayAxial';
import { MM } from '../kit/pcb';
import { PBR, plastic } from '../kit/pbr';
import type { PartBuilder } from './types';

const bands = [0x171716, 0x713a1f, 0xc8231c, 0xe1751f, 0xe4c833, 0x328049, 0x2055a3, 0x70409a, 0x8a8b89, 0xf7f5ef];

const buildAxial: PartBuilder = ({ instance, group }) => {
  const part = getAxialVariant(instance.kind);
  if (!part) throw new Error(`Unknown axial resistor ${instance.kind}`);
  const { body, diameter, span, leadDiameter } = part.size;
  const cylinder = (length: number, radius: number, x: number, material: ReturnType<typeof plastic> | ReturnType<typeof PBR.tin>) => {
    const mesh = new Mesh(new CylinderGeometry(radius * MM, radius * MM, length * MM, 24), material);
    mesh.rotation.z = Math.PI / 2;
    mesh.position.set(x * MM, diameter * MM / 2, 0);
    group.add(mesh);
  };
  cylinder(span, leadDiameter / 2, 0, PBR.tin());
  cylinder(body, diameter / 2, 0, plastic(Number.parseInt(axialFinish[part.technology].slice(1), 16), 0.72));

  if (part.technology === 'metal film') {
    const [digits, exponent] = part.ohms.toExponential(2).split('e');
    const multiplier = Number(exponent) - 2;
    const colors = [...digits!.replace('.', '')].map((digit) => bands[Number(digit)]!);
    colors.push(multiplier === -1 ? 0xc69b41 : bands[multiplier]!, bands[1]!);
    [-0.34, -0.20, -0.06, 0.08, 0.34].forEach((offset, index) =>
      cylinder(body * 0.08, diameter / 2 + 0.015, body * offset, plastic(colors[index]!, 0.65)));
  }
};

export const AXIAL_BUILDERS = Object.fromEntries(AXIAL_KINDS.map((kind) => [kind, buildAxial])) as Record<typeof AXIAL_KINDS[number], PartBuilder>;
