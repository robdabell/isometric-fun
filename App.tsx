import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { getPreset, type FormulaParams } from './src/formulas';
import { PlotSurface } from './src/plot/PlotSurface';
import { Controls } from './src/plot/Controls';
import { sampleSurface } from './src/plot/sampler';
import { useAnimationClock } from './src/plot/useAnimationClock';
import { DEFAULT_CAMERA, type Camera } from './src/plot/isometric';

export default function App() {
  const { width, height } = useWindowDimensions();

  const [presetId, setPresetId] = useState('sine-wave');
  const [params, setParams] = useState<FormulaParams>({
    amplitude: 1,
    frequency: 2,
    speed: 1.5,
  });
  const [resolution, setResolution] = useState(48);
  const [wireframe, setWireframe] = useState(true);
  const [fillOpacity, setFillOpacity] = useState(1);
  const [paletteKey, setPaletteKey] = useState('Ocean');
  const [xray, setXray] = useState(false);
  const [camera, setCamera] = useState<Camera>(DEFAULT_CAMERA);
  const [compare, setCompare] = useState(false);
  const { t, playing, toggle } = useAnimationClock(1);

  const preset = useMemo(() => getPreset(presetId), [presetId]);

  const panelW = compare ? width / 2 : width;
  const stageH = height - 120;

  // Right (live) panel: current camera + resolution.
  const rightSurface = useMemo(() => {
    const fn = preset.fn(params);
    // World coords span [-1,1]; the projected grid is ~2.4 world-units wide.
    const scale = Math.min(panelW, height) * 0.30;
    return sampleSurface(fn, t, {
      n: resolution,
      scale,
      offset: { x: panelW / 2, y: height / 2 + 10 },
      camera,
    });
  }, [preset, params, t, resolution, width, height, camera, compare]);

  // Left (v1-locked) panel: fixed iso camera, same scale, centred in left half.
  const leftSurface = useMemo(() => {
    if (!compare) return null;
    const fn = preset.fn(params);
    const scale = Math.min(panelW, height) * 0.30;
    return sampleSurface(fn, t, {
      n: resolution,
      scale,
      offset: { x: panelW / 2, y: height / 2 + 10 },
      camera: DEFAULT_CAMERA,
    });
  }, [preset, params, t, resolution, width, height, compare]);

  const onTogglePlay = useCallback(() => toggle(), [toggle]);

  return (
    <View style={[styles.root, { height }]}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Text style={styles.appTitle}>isometric·fun</Text>
        <Text style={styles.appSub}>
          {preset.description} · t = {t.toFixed(1)}s
        </Text>
      </View>

      <View style={styles.stage}>
        {compare && leftSurface && (
          <View style={styles.panel}>
            <Text style={styles.panelLabel}>v1 · original</Text>
            <PlotSurface
              surface={leftSurface}
              width={panelW}
              height={stageH}
              wireframe={true}
              fillOpacity={1}
              paletteKey={paletteKey}
              xray={false}
              classic
            />
          </View>
        )}
        <View style={compare ? styles.panel : styles.panelSingle}>
          {compare && <Text style={styles.panelLabel}>v2 · live</Text>}
          <PlotSurface
            surface={rightSurface}
            width={panelW}
            height={stageH}
            wireframe={wireframe}
            fillOpacity={fillOpacity}
            paletteKey={paletteKey}
            xray={xray}
          />
        </View>
      </View>

      <Controls
        presetId={presetId}
        onPreset={setPresetId}
        params={params}
        onParams={setParams}
        resolution={resolution}
        onResolution={setResolution}
        playing={playing}
        onTogglePlay={onTogglePlay}
        wireframe={wireframe}
        onWireframe={setWireframe}
        fillOpacity={fillOpacity}
        onFillOpacity={setFillOpacity}
        paletteKey={paletteKey}
        onPalette={setPaletteKey}
        xray={xray}
        onXray={setXray}
        camera={camera}
        onCamera={setCamera}
        compare={compare}
        onCompare={setCompare}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0b0e13',
  },
  header: {
    padding: 14,
    paddingBottom: 6,
  },
  appTitle: {
    color: '#e8eef5',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  appSub: {
    color: '#7d8794',
    fontSize: 12,
    marginTop: 2,
  },
  stage: {
    flex: 1,
    flexDirection: 'row',
  },
  panel: {
    flex: 1,
    borderRightWidth: 1,
    borderRightColor: '#232a35',
  },
  panelSingle: {
    flex: 1,
  },
  panelLabel: {
    color: '#5a6472',
    fontSize: 10,
    textAlign: 'center',
    padding: 2,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
});
