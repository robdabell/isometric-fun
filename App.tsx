import React, { useCallback, useMemo, useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { getPreset, type FormulaParams } from './src/formulas';
import { PlotSurface } from './src/plot/PlotSurface';
import { Controls } from './src/plot/Controls';
import { ControlsV1 } from './src/plot/ControlsV1';
import { sampleSurface } from './src/plot/sampler';
import { useAnimationClock } from './src/plot/useAnimationClock';
import { DEFAULT_CAMERA, type Camera } from './src/plot/isometric';

type Version = 'v1' | 'v2';

// Web-only: which URL did we land on? `/v2` → v2; otherwise v1 (original).
function detectVersion(): Version {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const path = window.location.pathname.toLowerCase();
    if (path.endsWith('/v2') || path.endsWith('/v2/')) return 'v2';
    if (path.endsWith('/v1')) return 'v1';
  }
  return 'v1';
}

function navigateToVersion(target: Version) {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;
  window.location.href = target === 'v2' ? '/v2' : '/';
}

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
  const [points, setPoints] = useState(false);
  const [fillOpacity, setFillOpacity] = useState(1);
  const [paletteKey, setPaletteKey] = useState('Ocean');
  const [xray, setXray] = useState(false);
  const [camera, setCamera] = useState<Camera>(DEFAULT_CAMERA);
  const [version] = useState<Version>(detectVersion);
  const isV2 = version === 'v2';
  const { t, playing, toggle } = useAnimationClock(1);

  const preset = useMemo(() => getPreset(presetId), [presetId]);

  // v1 is the faithful original (dimetric projection, classic shading);
  // v2 uses the camera-based projection and extended controls.
  const stageH = height - 120;
  const surface = useMemo(() => {
    const fn = preset.fn(params);
    // World coords span [-1,1]; the projected grid is ~2.4 world-units wide.
    const scale = Math.min(width, height) * 0.30;
    return sampleSurface(fn, t, {
      n: resolution,
      scale,
      offset: { x: width / 2, y: height / 2 + 10 },
      camera: isV2 ? camera : DEFAULT_CAMERA,
      projection: isV2 ? 'camera' : 'v1',
    });
  }, [preset, params, t, resolution, width, height, camera, isV2]);

  const onTogglePlay = useCallback(() => toggle(), [toggle]);

  return (
    <View style={[styles.root, { height }]}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.appTitle}>isometric·fun</Text>
          <TouchableOpacity
            style={styles.versionBadge}
            onPress={() => navigateToVersion(isV2 ? 'v1' : 'v2')}
          >
            <Text style={styles.versionBadgeText}>
              {isV2 ? 'v2 · extended  →' : 'v1 · original  →'}
            </Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.appSub}>
          {preset.description} · t = {t.toFixed(1)}s
        </Text>
      </View>

      {isV2 ? (
        // v2: full-bleed panel with the extended feature set.
        <View style={styles.stage}>
          <View style={styles.panel}>
            <PlotSurface
              surface={surface}
              width={width}
              height={stageH}
              wireframe={wireframe}
              points={points}
              fillOpacity={fillOpacity}
              paletteKey={paletteKey}
              xray={xray}
            />
          </View>
        </View>
      ) : (
        // v1: the faithful original — classic shading, dimetric projection,
        // original controls, no panel wrapper (matches be6e3a8).
        <View style={styles.stage}>
          <PlotSurface
            surface={surface}
            width={width}
            height={stageH}
            wireframe={wireframe}
            points={points}
            fillOpacity={wireframe ? 0.92 : 1}
            classic
          />
        </View>
      )}

      {isV2 ? (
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
          points={points}
          onPoints={setPoints}
          fillOpacity={fillOpacity}
          onFillOpacity={setFillOpacity}
          paletteKey={paletteKey}
          onPalette={setPaletteKey}
          xray={xray}
          onXray={setXray}
          camera={camera}
          onCamera={setCamera}
          isV2={isV2}
        />
      ) : (
        <ControlsV1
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
          points={points}
          onPoints={setPoints}
        />
      )}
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stage: {
    flex: 1,
  },
  panel: {
    flex: 1,
  },
  versionBadge: {
    alignSelf: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(40,120,220,0.28)',
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: 'rgba(40,120,220,0.6)',
  },
  versionBadgeText: {
    color: '#bcd4ff',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
});
