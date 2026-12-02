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
  const [paletteKey, setPaletteKey] = useState('ocean');
  const [xray, setXray] = useState(false);
  const [camera, setCamera] = useState<Camera>(DEFAULT_CAMERA);
  const { t, playing, toggle } = useAnimationClock(1);

  const surface = useMemo(() => {
    const fn = getPreset(presetId).fn(params);
    // World coords span [-1,1]; the projected grid is ~2.4 world-units wide.
    const scale = Math.min(width, height) * 0.30;
    return sampleSurface(fn, t, {
      n: resolution,
      scale,
      offset: { x: width / 2, y: height / 2 + 10 },
      camera,
    });
  }, [presetId, params, t, resolution, width, height, camera]);

  const onTogglePlay = useCallback(() => toggle(), [toggle]);

  return (
    <View style={[styles.root, { height }]}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Text style={styles.appTitle}>isometric·fun</Text>
        <Text style={styles.appSub}>
          {getPreset(presetId).description} · t = {t.toFixed(1)}s
        </Text>
      </View>

      <View style={styles.stage}>
        <PlotSurface
          surface={surface}
          width={width}
          height={height - 120}
          wireframe={wireframe}
          fillOpacity={fillOpacity}
          paletteKey={paletteKey}
          xray={xray}
        />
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
  },
});
