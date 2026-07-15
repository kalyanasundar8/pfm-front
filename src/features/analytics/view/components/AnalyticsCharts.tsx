// ─── AnalyticsCharts (Pure SVG) ────────────────────────────────────────────────

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, {
  Circle,
  Rect,
  Path,
  G,
  Line,
  Defs,
  LinearGradient,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { Colors, Fonts } from '@/constants/theme';

export interface ChartDataItem {
  label: string;
  value: number;
  color: string;
}

interface AnalyticsChartsProps {
  data: ChartDataItem[];
  variety: 'donut' | 'pie' | 'bar' | 'hbar' | 'line';
}

export function AnalyticsCharts({ data, variety }: AnalyticsChartsProps) {
  const filteredData = data.filter((item) => item.value > 0);
  const total = filteredData.reduce((sum, item) => sum + item.value, 0);

  if (filteredData.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No data available for chart</Text>
      </View>
    );
  }

  // 1. Donut & Pie Charts
  if (variety === 'donut' || variety === 'pie') {
    const size = 200;
    const center = size / 2;
    const strokeWidth = variety === 'donut' ? 24 : 70; // Pie is just a thick donut!
    const radius = center - strokeWidth / 2;
    const circumference = 2 * Math.PI * radius;

    let accumulatedAngle = 0;

    return (
      <View style={styles.container}>
        <Svg width={size} height={size}>
          <G transform={`rotate(-90 ${center} ${center})`}>
            {filteredData.map((item, index) => {
              const percentage = total > 0 ? item.value / total : 0;
              const strokeOffset = circumference - percentage * circumference;
              const strokeRotation = accumulatedAngle;
              accumulatedAngle += percentage * 360;

              return (
                <Circle
                  key={index}
                  cx={center}
                  cy={center}
                  r={radius}
                  stroke={item.color}
                  strokeWidth={strokeWidth}
                  fill="transparent"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  transform={`rotate(${strokeRotation} ${center} ${center})`}
                />
              );
            })}
          </G>
        </Svg>

        {/* Custom Legend underneath */}
        <View style={styles.legendContainer}>
          {filteredData.map((item, index) => (
            <View key={index} style={styles.legendRow}>
              <View style={[styles.legendIndicator, { backgroundColor: item.color }]} />
              <Text style={styles.legendText} numberOfLines={1}>
                {item.label} ({Math.round((item.value / total) * 100)}%)
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  }

  // 2. Vertical Bar Chart
  if (variety === 'bar') {
    const width = 280;
    const height = 180;
    const padding = 30;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    const maxVal = Math.max(...filteredData.map((d) => d.value), 1);
    const barWidth = Math.max(chartWidth / filteredData.length * 0.6, 12);
    const barGap = (chartWidth - barWidth * filteredData.length) / (filteredData.length + 1);

    return (
      <View style={styles.container}>
        <Svg width={width} height={height}>
          {/* Y Axis line */}
          <Line
            x1={padding}
            y1={padding}
            x2={padding}
            y2={height - padding}
            stroke="#E5E7EB"
            strokeWidth={1}
          />
          {/* X Axis line */}
          <Line
            x1={padding}
            y1={height - padding}
            x2={width - padding}
            y2={height - padding}
            stroke="#E5E7EB"
            strokeWidth={1}
          />

          {filteredData.map((item, index) => {
            const barHeight = (item.value / maxVal) * chartHeight;
            const x = padding + barGap + index * (barWidth + barGap);
            const y = height - padding - barHeight;

            return (
              <G key={index}>
                <Rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  fill={item.color}
                  rx={2}
                  ry={2}
                />
                {/* Text Label on top of bar */}
                <SvgText
                  x={x + barWidth / 2}
                  y={y - 6}
                  fill={Colors.dark.textSecondary}
                  fontSize={8}
                  textAnchor="middle"
                  fontFamily={Fonts.sansBold}
                >
                  {Math.round((item.value / total) * 100)}%
                </SvgText>
              </G>
            );
          })}
        </Svg>

        <View style={styles.legendContainer}>
          {filteredData.map((item, index) => (
            <View key={index} style={styles.legendRow}>
              <View style={[styles.legendIndicator, { backgroundColor: item.color }]} />
              <Text style={styles.legendText} numberOfLines={1}>
                {item.label}
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  }

  // 3. Horizontal Progress Rows
  if (variety === 'hbar') {
    return (
      <View style={styles.containerHBar}>
        {filteredData.map((item, index) => {
          const percent = total > 0 ? (item.value / total) * 100 : 0;
          return (
            <View key={index} style={styles.hbarRow}>
              <View style={styles.hbarMeta}>
                <Text style={styles.hbarLabel}>{item.label}</Text>
                <Text style={styles.hbarValue}>
                  {Math.round(percent)}%
                </Text>
              </View>
              <View style={styles.hbarProgressBg}>
                <View
                  style={[
                    styles.hbarProgressFill,
                    { width: `${percent}%`, backgroundColor: item.color },
                  ]}
                />
              </View>
            </View>
          );
        })}
      </View>
    );
  }

  // 4. Line / Area Chart
  if (variety === 'line') {
    const width = 280;
    const height = 180;
    const padding = 20;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    const maxVal = Math.max(...filteredData.map((d) => d.value), 1);
    const stepX = filteredData.length > 1 ? chartWidth / (filteredData.length - 1) : chartWidth;

    // Build SVG Path
    let linePath = '';
    let areaPath = '';

    filteredData.forEach((item, index) => {
      const x = padding + index * stepX;
      const y = height - padding - (item.value / maxVal) * chartHeight;

      if (index === 0) {
        linePath += `M ${x} ${y}`;
        areaPath += `M ${x} ${height - padding} L ${x} ${y}`;
      } else {
        linePath += ` L ${x} ${y}`;
        areaPath += ` L ${x} ${y}`;
      }

      if (index === filteredData.length - 1) {
        areaPath += ` L ${x} ${height - padding} Z`;
      }
    });

    return (
      <View style={styles.container}>
        <Svg width={width} height={height}>
          <Defs>
            <LinearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#1A73E8" stopOpacity={0.25} />
              <Stop offset="100%" stopColor="#1A73E8" stopOpacity={0.0} />
            </LinearGradient>
          </Defs>

          {/* Grid lines */}
          <Line
            x1={padding}
            y1={padding}
            x2={width - padding}
            y2={padding}
            stroke="#F3F4F6"
            strokeWidth={1}
          />
          <Line
            x1={padding}
            y1={padding + chartHeight / 2}
            x2={width - padding}
            y2={padding + chartHeight / 2}
            stroke="#F3F4F6"
            strokeWidth={1}
          />
          <Line
            x1={padding}
            y1={height - padding}
            x2={width - padding}
            y2={height - padding}
            stroke="#E5E7EB"
            strokeWidth={1}
          />

          {/* Area under the line */}
          {filteredData.length > 1 && (
            <Path d={areaPath} fill="url(#areaGradient)" />
          )}

          {/* Actual Line Path */}
          {filteredData.length > 1 ? (
            <Path d={linePath} fill="none" stroke="#1A73E8" strokeWidth={3} />
          ) : (
            <Circle
              cx={padding + chartWidth / 2}
              cy={height - padding - (filteredData[0].value / maxVal) * chartHeight}
              r={6}
              fill="#1A73E8"
            />
          )}

          {/* Data Points dot */}
          {filteredData.map((item, index) => {
            const x = padding + index * stepX;
            const y = height - padding - (item.value / maxVal) * chartHeight;
            return (
              <Circle
                key={index}
                cx={x}
                cy={y}
                r={4}
                fill="#FFFFFF"
                stroke={item.color}
                strokeWidth={2}
              />
            );
          })}
        </Svg>

        <View style={styles.legendContainer}>
          {filteredData.map((item, index) => (
            <View key={index} style={styles.legendRow}>
              <View style={[styles.legendIndicator, { backgroundColor: item.color }]} />
              <Text style={styles.legendText} numberOfLines={1}>
                {item.label}
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  emptyContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  legendContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginTop: 16,
    paddingHorizontal: 8,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 10,
    color: '#4B5563',
  },
  containerHBar: {
    width: '100%',
    paddingVertical: 8,
    gap: 14,
  },
  hbarRow: {
    gap: 6,
  },
  hbarMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  hbarLabel: {
    fontFamily: Fonts.sansBold,
    fontSize: 12,
    color: Colors.dark.text,
  },
  hbarValue: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11,
    color: Colors.dark.textSecondary,
  },
  hbarProgressBg: {
    height: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    overflow: 'hidden',
  },
  hbarProgressFill: {
    height: '100%',
    borderRadius: 4,
  },
});
