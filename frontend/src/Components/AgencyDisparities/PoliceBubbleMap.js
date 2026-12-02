import React, { useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { Geographies, Geography, Marker } from 'react-simple-maps';
import { scaleLog } from 'd3-scale';
import { ascending, quantileSorted } from 'd3-array';

import { getDisparityPoliceURL, COUNTIES_GEOJSON_URL } from '../../Services/endpoints';
import { DISPARITY_COLORS, fmt, agencySearchRateLink } from './disparityConstants';
import useCountiesGeojson from './useCountiesGeojson';
import useDisparityData from './useDisparityData';
import DisparityTable from './DisparityTable';
import { NcMap, MapTooltip, MAP_WIDTH } from './MapPrimitives';
import * as S from './AgencyDisparities.styled';

const columns = [
  { key: 'group_name', label: 'Agency', link: agencySearchRateLink },
  { key: 'driver_race', label: 'Race' },
  { key: 'population', label: 'Population', numeric: true, format: fmt.int },
  { key: 'total_population', label: 'Total population', numeric: true, format: fmt.int },
  { key: 'stops', label: 'Stops', numeric: true, format: fmt.int },
  { key: 'total_stops', label: 'Total stops', numeric: true, format: fmt.int },
  { key: 'stop_rate', label: 'Stop rate', numeric: true, format: fmt.ratio },
  { key: 'baseline_rate', label: 'Baseline rate', numeric: true, format: fmt.ratio },
  { key: 'stop_rate_ratio', label: 'Stop rate ratio', numeric: true, format: fmt.ratio },
  { key: 'times_likely', label: 'Times as likely', numeric: true, format: fmt.times },
  { key: 'disparity_category', label: 'Disparity' },
];

const BUBBLE_MIN_RADIUS = 4;
const BUBBLE_MAX_RADIUS = 24;
const MAJOR_AGENCY_STOPS = 15000;

export const AGENCY_VOLUME_BANDS = [
  { key: 'all', label: 'All agencies', shortLabel: 'All', min: 0, max: null },
  { key: 'under-1000', label: 'Less than 1,000 stops', shortLabel: '<1k', min: 0, max: 1000 },
  { key: '1000-4999', label: '1,000-4,999 stops', shortLabel: '1-5k', min: 1000, max: 5000 },
  { key: '5000-9999', label: '5,000-9,999 stops', shortLabel: '5-10k', min: 5000, max: 10000 },
  {
    key: '10000-14999',
    label: '10,000-14,999 stops',
    shortLabel: '10-15k',
    min: 10000,
    max: 15000,
  },
  {
    key: '15000-19999',
    label: '15,000-19,999 stops',
    shortLabel: '15-20k',
    min: 15000,
    max: 20000,
  },
  { key: '20000-plus', label: '20,000+ stops', shortLabel: '20k+', min: 20000, max: null },
];

export const AGENCY_VOLUME_FILTERS = {
  ALL: 'all',
  MAJOR: 'major',
  SMALLER: 'smaller',
};

const totalStops = (row) => {
  const value = Number(row.total_stops);
  return Number.isFinite(value) ? value : 0;
};

export function filterAgenciesByVolume(rows, volumeFilter) {
  const band = AGENCY_VOLUME_BANDS.find(({ key }) => key === volumeFilter);
  if (band?.key === 'all') return rows;
  if (band) {
    return rows.filter((row) => {
      const volume = totalStops(row);
      return volume >= band.min && (band.max === null || volume < band.max);
    });
  }
  if (volumeFilter === AGENCY_VOLUME_FILTERS.MAJOR) {
    return rows.filter((row) => totalStops(row) >= MAJOR_AGENCY_STOPS);
  }
  if (volumeFilter === AGENCY_VOLUME_FILTERS.SMALLER) {
    return rows.filter((row) => totalStops(row) < MAJOR_AGENCY_STOPS);
  }
  return rows;
}

// Marker only applies the style for its current state, so each state needs the cursor.
const BUBBLE_CURSOR = { cursor: 'pointer' };

// Round to one significant figure (e.g. 17,119 -> 20,000) for legend labels.
const roundSignificant = (value) => {
  const magnitude = 10 ** Math.floor(Math.log10(value));
  return Math.round(value / magnitude) * magnitude;
};

export default function PoliceBubbleMap({ year, race }) {
  const history = useHistory();
  const { geojson, error: geojsonError } = useCountiesGeojson(COUNTIES_GEOJSON_URL);
  const { rows, loading, error } = useDisparityData(getDisparityPoliceURL({ year, race }));
  const [tooltip, setTooltip] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [showSubThreshold, setShowSubThreshold] = useState(true);
  const [hiddenCategories, setHiddenCategories] = useState(() => new Set());
  const [volumeFilter, setVolumeFilter] = useState(AGENCY_VOLUME_FILTERS.ALL);

  // Markers unmount while new data loads without firing mouseleave, so drop any
  // hover left over from the previous year/race.
  useEffect(() => {
    setTooltip(null);
    setHovered(null);
  }, [rows]);

  // Bubble radius scales with the log of an agency's total stops (all races, not
  // the selected group's stops). Stop volumes span several orders of magnitude, so
  // a log scale keeps low- and mid-volume agencies visually distinguishable. The
  // domain runs from the smallest agency to the 95th percentile and is clamped,
  // so a few very high-volume agencies don't stretch the scale.
  const { sizeScale, sizeLegend } = useMemo(() => {
    const totals = rows
      .map((r) => r.total_stops || 0)
      .filter((t) => t > 0)
      .sort(ascending);
    if (!totals.length) {
      return { sizeScale: () => BUBBLE_MIN_RADIUS, sizeLegend: [] };
    }
    const low = totals[0];
    const high = Math.max(quantileSorted(totals, 0.95), low + 1);
    const scale = scaleLog()
      .domain([low, high])
      .range([BUBBLE_MIN_RADIUS, BUBBLE_MAX_RADIUS])
      .clamp(true);
    const legendValues = [low, quantileSorted(totals, 0.5), high].map(roundSignificant);
    return {
      // Guard against log(0) for agencies with no total_stops value.
      sizeScale: (value) => scale(Math.max(value, low)),
      // The largest entry is the clamp point, so it stands for that many stops or more.
      sizeLegend: [...new Set(legendValues)].map((value, i, values) => ({
        value,
        radius: scale(value),
        capped: i === values.length - 1,
      })),
    };
  }, [rows]);

  if (error) return <S.FetchError>Unable to load police data. Please try again.</S.FetchError>;
  if (geojsonError)
    return <S.FetchError>Unable to load county map. Please try again.</S.FetchError>;
  if (loading || !geojson) return <S.Loading height="500px">Loading map…</S.Loading>;

  const handleMove = (evt, row) => {
    const star = row.small_population ? '*' : '';
    const body = [
      `${row.times_likely.toFixed(2)}×${star} as likely`,
      row.disparity_category,
      `Stops (${race}): ${row.stops}`,
      `Total: ${row.total_stops}`,
    ];
    if (row.small_population) {
      body.push('*Small population (< 10,000) — ratio may be less statistically reliable.');
    }
    setHovered(row);
    setTooltip({
      x: evt.clientX,
      y: evt.clientY,
      title: row.group_name,
      body,
    });
  };

  const clearHover = () => {
    setTooltip(null);
    setHovered(null);
  };

  const toggleCategory = (label) => {
    setHiddenCategories((prev) => {
      const next = new Set(prev);
      if (!next.delete(label)) next.add(label);
      return next;
    });
    clearHover();
  };

  const handleVolumeChange = (nextFilter) => {
    setVolumeFilter(nextFilter);
    clearHover();
  };

  const handleClick = (row) => history.push(agencySearchRateLink(row, year));

  const categoryRows = rows
    .filter((row) => showSubThreshold || !row.small_population)
    .filter((row) => !hiddenCategories.has(row.disparity_category));
  const visibleRows = filterAgenciesByVolume(categoryRows, volumeFilter)
    // Draw large bubbles first so small ones stay visible and clickable on top.
    .sort((a, b) => (b.total_stops || 0) - (a.total_stops || 0));

  return (
    <div>
      <DisparityTable
        rows={rows}
        columns={columns}
        title={`Police Departments Stop Rate Ratios — ${race}`}
        downloadName={`police-disparities-${race}`}
        year={year}
      />
      <S.Legend>
        {Object.entries(DISPARITY_COLORS).map(([label, color]) => {
          const hidden = hiddenCategories.has(label);
          return (
            <S.LegendToggle
              key={label}
              type="button"
              off={hidden}
              aria-pressed={!hidden}
              title={`${hidden ? 'Show' : 'Hide'} ${label} agencies`}
              onClick={() => toggleCategory(label)}
            >
              <S.Swatch round color={color} /> {label}
            </S.LegendToggle>
          );
        })}
        <S.LegendToggle
          type="button"
          off={!showSubThreshold}
          aria-pressed={showSubThreshold}
          title={`${showSubThreshold ? 'Hide' : 'Show'} sub-threshold agencies`}
          onClick={() => {
            setShowSubThreshold((show) => !show);
            clearHover();
          }}
        >
          <S.Swatch round dashed faded /> Sub-threshold, actively reporting (&lt; 10,000 population)
        </S.LegendToggle>
      </S.Legend>
      <S.VolumeFilter role="group" aria-label="Agency stop volume">
        <S.VolumeFilterButton
          type="button"
          aria-pressed={volumeFilter === AGENCY_VOLUME_FILTERS.ALL}
          onClick={() => handleVolumeChange(AGENCY_VOLUME_FILTERS.ALL)}
        >
          All agencies
        </S.VolumeFilterButton>
        <S.VolumeFilterButton
          type="button"
          aria-pressed={volumeFilter === AGENCY_VOLUME_FILTERS.MAJOR}
          onClick={() => handleVolumeChange(AGENCY_VOLUME_FILTERS.MAJOR)}
        >
          15,000+ stops
        </S.VolumeFilterButton>
        <S.VolumeFilterButton
          type="button"
          aria-pressed={volumeFilter === AGENCY_VOLUME_FILTERS.SMALLER}
          onClick={() => handleVolumeChange(AGENCY_VOLUME_FILTERS.SMALLER)}
        >
          Under 15,000 stops
        </S.VolumeFilterButton>
      </S.VolumeFilter>
      {sizeLegend.length > 0 && (
        <S.BubbleLegend>
          Bubble size = total stops:
          {sizeLegend.map(({ value, radius, capped }) => (
            <S.LegendItem key={value}>
              <S.BubbleSwatch size={radius * 2} mapWidth={MAP_WIDTH} /> {value.toLocaleString()}
              {capped && '+'}
            </S.LegendItem>
          ))}
        </S.BubbleLegend>
      )}
      {visibleRows.length === 0 && (
        <S.FilterStatus role="status">
          No agencies match the selected volume and disparity filters.
        </S.FilterStatus>
      )}
      <NcMap>
        <Geographies geography={geojson}>
          {({ geographies }) =>
            geographies.map((geo) => (
              <Geography
                key={geo.rsmKey}
                geography={geo}
                fill="#e4e9ee"
                stroke="#9aa5b1"
                strokeWidth={0.75}
                style={{ default: { outline: 'none' }, hover: { outline: 'none' } }}
              />
            ))
          }
        </Geographies>
        {visibleRows.map((row) => (
          <Marker
            key={row.group_id}
            coordinates={[row.longitude, row.latitude]}
            onMouseMove={(evt) => handleMove(evt, row)}
            onMouseLeave={clearHover}
            onClick={() => handleClick(row)}
            style={{ default: BUBBLE_CURSOR, hover: BUBBLE_CURSOR, pressed: BUBBLE_CURSOR }}
          >
            <circle
              r={sizeScale(row.total_stops || 0)}
              fill={DISPARITY_COLORS[row.disparity_category]}
              fillOpacity={row.small_population ? 0.4 : 0.75}
              stroke={row.small_population ? '#333333' : '#ffffff'}
              strokeWidth={row.small_population ? 1.5 : 0.5}
              strokeDasharray={row.small_population ? '2,2' : undefined}
            />
          </Marker>
        ))}
        {/* Drawn last so an overlapped bubble is fully visible while hovered. */}
        {hovered && (
          <Marker coordinates={[hovered.longitude, hovered.latitude]}>
            <circle
              r={sizeScale(hovered.total_stops || 0)}
              fill={DISPARITY_COLORS[hovered.disparity_category]}
              fillOpacity={0.9}
              stroke="#111111"
              strokeWidth={2}
              pointerEvents="none"
            />
          </Marker>
        )}
      </NcMap>
      <MapTooltip tooltip={tooltip} />
    </div>
  );
}
