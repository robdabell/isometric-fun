/**
 * Controls: preset picker, play/pause, speed, resolution, amplitude, wireframe.
 * Kept dependency-free (RN core + expo-status-bar only).
 */
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Switch,
} from 'react-native';
import { PRESETS, type FormulaParams } from '../formulas';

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
  onWireframe: (v: boolean) => void;
  points: boolean;
  onPoints: (v: boolean) => void;
}

const RESOLUTIONS = [16, 32, 48, 64, 96];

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
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  return (
    <View style={styles.sliderRow}>
      <Text style={styles.sliderLabel}>{label}</Text>
      <TouchableOpacity
        style={styles.mini}
        onPress={() => onChange(clamp(+(value - step).toFixed(3)))}
      >
        <Text style={styles.miniText}>−</Text>
      </TouchableOpacity>
      <Text style={styles.sliderValue}>
        {format ? format(value) : value.toFixed(1)}
      </Text>
      <TouchableOpacity
        style={styles.mini}
        onPress={() => onChange(clamp(+(value + step).toFixed(3)))}
      >
        <Text style={styles.miniText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

export function ControlsV1(props: Props) {
  const { params, onParams } = props;

  return (
    <View style={styles.panel}>
      <Text style={styles.title}>Formula</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {PRESETS.map((p) => (
          <TouchableOpacity
            key={p.id}
            style={[styles.chip, p.id === props.presetId && styles.chipActive]}
            onPress={() => props.onPreset(p.id)}
            activeOpacity={0.7}
          >
            <Text style={[styles.chipText, p.id === props.presetId && styles.chipTextActive]}>
              {p.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.title}>Animation</Text>
      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.btn, props.playing && styles.btnActive]}
          onPress={props.onTogglePlay}
        >
          <Text style={styles.btnText}>{props.playing ? '⏸ Pause' : '▶ Play'}</Text>
        </TouchableOpacity>
        <View style={styles.row}>
          <TouchableOpacity style={styles.btn} onPress={() => props.onParams({ ...params, speed: Math.max(0.1, +(params.speed - 0.25).toFixed(2)) })}>
            <Text style={styles.btnText}>Speed −</Text>
          </TouchableOpacity>
          <Text style={styles.speedLabel}>{params.speed.toFixed(2)}×</Text>
          <TouchableOpacity style={styles.btn} onPress={() => props.onParams({ ...params, speed: +(params.speed + 0.25).toFixed(2)}) }>
            <Text style={styles.btnText}>Speed +</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.title}>Surface</Text>
      <View style={styles.row}>
        <Text style={styles.kLabel}>Resolution</Text>
        <View style={styles.row}>
          {RESOLUTIONS.map((n) => (
            <TouchableOpacity
              key={n}
              style={[styles.mini, n === props.resolution && styles.miniActive]}
              onPress={() => props.onResolution(n)}
            >
              <Text style={styles.miniText}>{n}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <Slider label="Amplitude" value={params.amplitude} min={0.2} max={1.5} step={0.1}
        onChange={(v) => onParams({ ...params, amplitude: v })} />
      <Slider label="Frequency" value={params.frequency} min={0.5} max={4} step={0.5}
        onChange={(v) => onParams({ ...params, frequency: v })} />

      <View style={styles.row}>
        <Text style={styles.kLabel}>Wireframe</Text>
        <Switch
          value={props.wireframe}
          onValueChange={props.onWireframe}
          trackColor={{ false: '#333a45', true: '#4f8cff' }}
          thumbColor="#fff"
        />
      </View>
      <View style={styles.row}>
        <Text style={styles.kLabel}>Points</Text>
        <Switch
          value={props.points}
          onValueChange={props.onPoints}
          trackColor={{ false: '#333a45', true: '#4f8cff' }}
          thumbColor="#fff"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    gap: 8,
    padding: 12,
    backgroundColor: '#12161d',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  title: {
    color: '#7d8794',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 6,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#1c232e',
    marginRight: 8,
  },
  chipActive: { backgroundColor: '#274a7c' },
  chipText: { color: '#9aa5b1', fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#dbe7ff' },
  btn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#1c232e',
  },
  btnActive: { backgroundColor: '#274a7c' },
  btnText: { color: '#dbe7ff', fontSize: 13, fontWeight: '600' },
  mini: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: '#1c232e' },
  miniActive: { backgroundColor: '#274a7c' },
  miniText: { color: '#9aa5b1', fontSize: 12, fontWeight: '600' },
  kLabel: { color: '#9aa5b1', fontSize: 13, flex: 1 },
  sliderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sliderLabel: { color: '#c3ccd6', fontSize: 13 },
  sliderValue: { color: '#7d8794', fontSize: 13, fontVariant: ['tabular-nums'] },
  speedLabel: { color: '#c3ccd6', fontSize: 13, minWidth: 44, textAlign: 'center' },
});
