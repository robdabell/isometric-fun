/**
 * On-screen controls: formula presets, per-formula parameters, render
 * options (fill opacity, palette, x-ray, wireframe) and camera
 * (azimuth/elevation + presets). Core-RN only (ADR-001).
 */
import React from 'react';
import { ScrollView, Switch, Text, TouchableOpacity, View } from 'react-native';
import { PRESETS, type FormulaParams } from '../formulas';
import { CAMERA_PRESETS, type Camera } from './isometric';
import { PALETTES } from './palettes';

interface Props {
  presetId: string;
  onPreset: (id: string) => void;
  params: FormulaParams;
  onParams: (p: FormulaParams) => void;
  resolution: number;
  onResolution: (n: number) => void;
  playing: boolean;
  onTogglePlay: () => void;
  wireframe: boolean;
  onWireframe: (on: boolean) => void;
  points: boolean;
  onPoints: (on: boolean) => void;
  fillOpacity: number;
  onFillOpacity: (v: number) => void;
  paletteKey: string;
  onPalette: (key: string) => void;
  xray: boolean;
  onXray: (on: boolean) => void;
  /**
   * URL version (ADR-0008). `true` for `/v2` — render the full v2 controls
   * (fill, palette, x-ray, camera, grid). `false` for `/` — the original v1
   * look, so only the formula / params / animate sections are shown.
   */
  isV2: boolean;
  camera: Camera;
  onCamera: (c: Camera) => void;
}

const RESOLUTIONS = [16, 32, 48, 64, 96];

function SectionLabel({ text }: { text: string }) {
  return <Text style={styles.sectionLabel}>{text}</Text>;
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  const nudge = (dir: 1 | -1) => {
    const next = Math.min(max, Math.max(min, value + dir * step));
    onChange(Number(next.toFixed(4)));
  };
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <TouchableOpacity accessibilityRole="button" onPress={() => nudge(-1)} style={styles.nudgeBtn}>
        <Text style={styles.nudgeText}>−</Text>
      </TouchableOpacity>
      <Text style={styles.rowValue}>{format ? format(value) : String(value)}</Text>
      <TouchableOpacity accessibilityRole="button" onPress={() => nudge(1)} style={styles.nudgeBtn}>
        <Text style={styles.nudgeText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function Controls(props: Props) {
  const {
    presetId, onPreset, params, onParams, resolution, onResolution,
    playing, onTogglePlay, wireframe, onWireframe, points, onPoints,
    fillOpacity, onFillOpacity, paletteKey, onPalette,
    xray, onXray, camera, onCamera,
    isV2,
  } = props;
  const active = PRESETS.find((p) => p.id === presetId);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <SectionLabel text="Formula" />
      <View style={styles.chipRow}>
        {PRESETS.map((p) => (
          <Chip
            key={p.id}
            label={p.name}
            active={p.id === presetId}
            onPress={() => onPreset(p.id)}
          />
        ))}
      </View>
      {active ? <Text style={styles.hint}>{active.description}</Text> : null}

      <View style={styles.group}>
        <Slider
          label="Amplitude"
          value={params.amplitude}
          min={0.2} max={3} step={0.1}
          onChange={(v) => onParams({ ...params, amplitude: v })}
          format={(v) => v.toFixed(1)}
        />
        <Slider
          label="Frequency"
          value={params.frequency}
          min={0.5} max={6} step={0.5}
          onChange={(v) => onParams({ ...params, frequency: v })}
          format={(v) => v.toFixed(1)}
        />
        <Slider
          label="Speed"
          value={params.speed}
          min={0} max={4} step={0.25}
          onChange={(v) => onParams({ ...params, speed: v })}
          format={(v) => v.toFixed(2)}
        />
      </View>

      <SectionLabel text="Animate" />
      <View style={styles.group}>
        <View style={styles.switchRow}>
          <View style={styles.switchLabelWrap}>
            <Text style={styles.switchLabel}>Animate</Text>
            <Text style={styles.hint}>t advances; wave scrolls</Text>
          </View>
          <Switch value={playing} onValueChange={onTogglePlay} accessibilityLabel="Toggle animation" />
        </View>
      </View>

      {isV2 ? (
        <>
          <SectionLabel text="Render" />
          <View style={styles.group}>
            <Slider
              label="Fill opacity"
              value={fillOpacity}
              min={0} max={1} step={0.05}
              onChange={onFillOpacity}
              format={(v) => `${Math.round(v * 100)}%`}
            />
            <View style={styles.chipRow}>
              {PALETTES.map((pal) => (
                <Chip
                  key={pal.name}
                  label={pal.name}
                  active={pal.name === paletteKey}
                  onPress={() => onPalette(pal.name)}
                />
              ))}
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Wireframe</Text>
              <Switch
                value={wireframe}
                onValueChange={onWireframe}
                accessibilityLabel="Toggle wireframe"
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Points</Text>
              <Switch
                value={points}
                onValueChange={onPoints}
                accessibilityLabel="Toggle points mode"
              />
            </View>
            <View style={styles.switchRow}>
              <View style={styles.switchLabelWrap}>
                <Text style={styles.switchLabel}>X-ray grid</Text>
                <Text style={styles.hint}>Draw grid lines through the fills (ignore depth)</Text>
              </View>
              <Switch value={xray} onValueChange={onXray} accessibilityLabel="Toggle x-ray grid" />
            </View>
          </View>

          <SectionLabel text="Camera" />
          <View style={styles.group}>
            <View style={styles.chipRow}>
              {Object.entries(CAMERA_PRESETS).map(([key, p]) => (
                <Chip
                  key={key}
                  label={p.label}
                  active={
                    camera.azimuth === p.camera.azimuth &&
                    camera.elevation === p.camera.elevation
                  }
                  onPress={() => onCamera(p.camera)}
                />
              ))}
            </View>
            <Slider
              label="Azimuth"
              value={camera.azimuth}
              min={0} max={360} step={15}
              onChange={(v) => onCamera({ ...camera, azimuth: v })}
              format={(v) => `${Math.round(v)}°`}
            />
            <Slider
              label="Elevation"
              value={camera.elevation}
              min={0} max={90} step={5}
              onChange={(v) => onCamera({ ...camera, elevation: v })}
              format={(v) => `${Math.round(v)}°`}
            />
          </View>
        </>
      ) : null}

      <SectionLabel text="Grid" />
      <View style={styles.group}>
        <View style={styles.chipRow}>
          {RESOLUTIONS.map((n) => (
            <Chip
              key={n}
              label={String(n)}
              active={n === resolution}
              onPress={() => onResolution(n)}
            />
          ))}
        </View>
      </View>

      <Text style={styles.hint}>
        Render: react-native-svg quads, depth-sorted (ADR-0002).
        Camera: rigid rotation — azimuth spins around Z, elevation tilts the view (ADR-0006).
      </Text>
    </ScrollView>
  );
}

const styles = {
  container: { flex: 1 } as const,
  content: { padding: 12, gap: 6 } as const,
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    opacity: 0.55,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.8,
    marginTop: 8,
  },
  hint: { fontSize: 12, opacity: 0.6, marginTop: 2 },
  group: {
    gap: 8,
    padding: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(127,127,127,0.10)',
  },
  row: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8 },
  rowLabel: { flex: 1, fontSize: 14 },
  rowValue: { width: 48, textAlign: 'right' as const, fontSize: 14, fontVariant: ['tabular-nums' as const] },
  nudgeBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: 'rgba(127,127,127,0.18)',
  },
  nudgeText: { fontSize: 18, lineHeight: 20, fontWeight: '600' as const },
  chipRow: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 6 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(127,127,127,0.16)',
  },
  chipActive: { backgroundColor: 'rgba(40,120,220,0.85)' },
  chipText: { fontSize: 13 },
  chipTextActive: { fontWeight: '700' as const },
  switchRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    gap: 8,
  },
  switchLabel: { fontSize: 14 },
  switchLabelWrap: { flex: 1, gap: 2 },
};
