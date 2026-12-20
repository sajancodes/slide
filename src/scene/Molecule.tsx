import { useMemo } from 'react';
import { Atom } from './Atom';
import { Bond, type BondOrder } from './Bond';
import { COLORS, GEOMETRY } from '../content/theme';

interface OzoneMoleculeProps {
  readonly position?: readonly [number, number, number];
  readonly rotation?: readonly [number, number, number];
  readonly scale?: number;
  readonly leftBond?: BondOrder;
  readonly rightBond?: BondOrder;
  readonly opacity?: number;
  readonly glow?: boolean;
}

export function getOzoneAtomPositions(): {
  readonly center: readonly [number, number, number];
  readonly left: readonly [number, number, number];
  readonly right: readonly [number, number, number];
} {
  const halfAngleRad = ((GEOMETRY.ozoneBondAngleDeg / 2) * Math.PI) / 180;
  const len = GEOMETRY.ozoneBondLengthVisual;
  const dx = Math.sin(halfAngleRad) * len;
  const dy = -Math.cos(halfAngleRad) * len;
  return {
    center: [0, len * 0.25, 0],
    left: [-dx, len * 0.25 + dy, 0],
    right: [dx, len * 0.25 + dy, 0],
  };
}

export function OzoneMolecule({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  leftBond = 'double',
  rightBond = 'single',
  opacity = 1,
  glow = true,
}: OzoneMoleculeProps) {
  const pts = useMemo(() => getOzoneAtomPositions(), []);
  const emissive = glow ? 0.42 : 0.18;

  return (
    <group
      position={[position[0], position[1], position[2]]}
      rotation={[rotation[0], rotation[1], rotation[2]]}
      scale={scale}
    >
      <Atom element="O3" position={pts.center} emissiveIntensity={emissive + 0.1} opacity={opacity} />
      <Atom element="O3" position={pts.left} emissiveIntensity={emissive} opacity={opacity} />
      <Atom element="O3" position={pts.right} emissiveIntensity={emissive} opacity={opacity} />
      <Bond start={pts.center} end={pts.left} order={leftBond} color={COLORS.ozone} opacity={opacity} />
      <Bond start={pts.center} end={pts.right} order={rightBond} color={COLORS.ozone} opacity={opacity} />
    </group>
  );
}

interface DioxygenMoleculeProps {
  readonly position?: readonly [number, number, number];
  readonly rotation?: readonly [number, number, number];
  readonly scale?: number;
  readonly opacity?: number;
}

export function DioxygenMolecule({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  opacity = 1,
}: DioxygenMoleculeProps) {
  const half = GEOMETRY.oxygenBondLengthVisual / 2;
  const left: readonly [number, number, number] = [-half, 0, 0];
  const right: readonly [number, number, number] = [half, 0, 0];
  return (
    <group
      position={[position[0], position[1], position[2]]}
      rotation={[rotation[0], rotation[1], rotation[2]]}
      scale={scale}
    >
      <Atom element="O" position={left} opacity={opacity} />
      <Atom element="O" position={right} opacity={opacity} />
      <Bond start={left} end={right} order="double" color={COLORS.oxygen} opacity={opacity} />
    </group>
  );
}

interface Freon12MoleculeProps {
  readonly position?: readonly [number, number, number];
  readonly rotation?: readonly [number, number, number];
  readonly scale?: number;
  readonly detachedClOffset?: number;
  readonly opacity?: number;
}

export function Freon12Molecule({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  detachedClOffset = 0,
  opacity = 1,
}: Freon12MoleculeProps) {
  const clTop: readonly [number, number, number] = [0.75 + detachedClOffset, 0.72 + detachedClOffset * 0.2, 0.1];
  const clSide: readonly [number, number, number] = [-0.72, -0.58, 0.42];
  const f1: readonly [number, number, number] = [0.46, -0.62, -0.45];
  const f2: readonly [number, number, number] = [-0.48, 0.56, -0.35];

  return (
    <group
      position={[position[0], position[1], position[2]]}
      rotation={[rotation[0], rotation[1], rotation[2]]}
      scale={scale}
    >
      <Atom element="C" position={[0, 0, 0]} opacity={opacity} />
      <Atom element="Cl" position={clSide} opacity={opacity} />
      <Atom element="F" position={f1} opacity={opacity} />
      <Atom element="F" position={f2} opacity={opacity} />
      <Bond start={[0, 0, 0]} end={clSide} color={COLORS.carbon} radius={0.07} opacity={opacity} />
      <Bond start={[0, 0, 0]} end={f1} color={COLORS.carbon} radius={0.065} opacity={opacity} />
      <Bond start={[0, 0, 0]} end={f2} color={COLORS.carbon} radius={0.065} opacity={opacity} />
      {detachedClOffset < 0.15 && (
        <Bond start={[0, 0, 0]} end={clTop} color={COLORS.chlorine} radius={0.07} opacity={opacity} />
      )}
      <Atom element="Cl" position={clTop} radical={detachedClOffset >= 0.15} opacity={opacity} />
    </group>
  );
}
