import React from "react";
import { Box, Typography } from "@mui/material";

const SMALL_NUMBERS = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
  "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
  "seventeen", "eighteen", "nineteen",
];

const TENS = [
  "", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety",
];

function numberToWords(number) {
  if (!Number.isFinite(number) || number < 0 || !Number.isInteger(number)) {
    return String(number);
  }

  let result;

  if (number < 20) {
    result = SMALL_NUMBERS[number];
  } else if (number < 100) {
    const tens = TENS[Math.floor(number / 10)];
    const remainder = number % 10;
    result = remainder ? `${tens}-${numberToWords(remainder)}` : tens;
  } else if (number < 1000) {
    const hundreds = `${SMALL_NUMBERS[Math.floor(number / 100)]} hundred`;
    const remainder = number % 100;
    result = remainder ? `${hundreds} ${numberToWords(remainder)}` : hundreds;
  } else {
    return String(number);
  }

  return result.replace(/\b\w/g, (char) => char.toUpperCase());
}

const SEASONS = ["FALL", "WINTER", "SPRING", "SUMMER"];
const YEAR_COUNT = 7;
const SEASON_COUNT = YEAR_COUNT * SEASONS.length;
const MIN_BLOCK_LANES = 6;

/**
 * Block format:
 * {
 *   id: "college",
 *   title: "Finish Undergraduate Degree",
 *   startYear: 2027,
 *   startSeason: "FALL", // FALL, WINTER, SPRING, SUMMER
 *   duration: 3,         // number of season-columns to span
 *   preferredRow: 2,      // preferred vertical lane (1 = top row)
 *   headerBg: "#263238",
 *   headerColor: "#ffffff",
 *   headerFontFamily: "Georgia, serif",
 *   headerFontSize: 14
 * }
 *
 * Blocks are automatically assigned to the first available vertical lane.
 * If two blocks overlap in time, the later block is placed in the next lane.
 */
function placeBlocks(blocks, startYear, laneCount) {
  const laneEnd = Array(laneCount).fill(-1);

  return blocks
    .map((block, originalIndex) => {
      const seasonIndex = SEASONS.indexOf(
        String(block.startSeason || "FALL").toUpperCase()
      );

      if (seasonIndex < 0) {
        console.warn(`FiveYearPlan: invalid startSeason for block "${block.id}".`);
        return null;
      }

      const startColumn =
        (Number(block.startYear) - startYear) * SEASONS.length + seasonIndex;
      const duration = Math.max(1, Math.floor(Number(block.duration) || 1));
      const endColumn = Math.min(SEASON_COUNT, startColumn + duration);

      if (
        !Number.isFinite(startColumn) ||
        startColumn < 0 ||
        startColumn >= SEASON_COUNT ||
        endColumn <= startColumn
      ) {
        console.warn(`FiveYearPlan: block "${block.id}" is outside the displayed five years.`);
        return null;
      }

      // preferredRow is one-based: 1 is the top lane.
      // Use it when available; otherwise fall back to the first available lane.
      const preferredLane = Number.isInteger(Number(block.preferredRow))
        ? Number(block.preferredRow) - 1
        : -1;

      let lane = -1;

      if (
        preferredLane >= 0 &&
        preferredLane < laneCount &&
        laneEnd[preferredLane] <= startColumn
      ) {
        lane = preferredLane;
      } else {
        lane = laneEnd.findIndex((end) => end <= startColumn);
      }

      if (lane < 0) {
        console.warn(`FiveYearPlan: no available lane for block "${block.id}". Increase laneCount.`);
        return null;
      }

      laneEnd[lane] = endColumn;

      return {
        ...block,
        _key: block.id ?? `block-${originalIndex}`,
        _startColumn: startColumn,
        _span: endColumn - startColumn,
        _lane: lane,
      };
    })
    .filter(Boolean);
}

const columnGrid = {
  display: "grid",
  gridTemplateColumns: `repeat(${SEASON_COUNT}, minmax(0, 1fr))`,
  textAlign: "center",
};

export default function FiveYearPlan({
  startAge = 25,
  startYear = new Date().getFullYear(),
  blocks = [],
  laneCount = MIN_BLOCK_LANES,
  className = "",
}) {
  const safeLaneCount = Math.max(1, Math.floor(laneCount) || MIN_BLOCK_LANES);
  const placedBlocks = placeBlocks(blocks, startYear, safeLaneCount);

  return (
    <Box
      className={className}
      sx={{
        width: "100%",
        height: "96vh",
        minHeight: 420,
        minWidth: 0,
        color: "#242424",
        fontFamily: "Arial, Helvetica, sans-serif",
        display: "flex",
        flexDirection: "column",
        boxSizing: "border-box",
      }}
    >
      <Box
        sx={{
          width: "100%",
          flex: 1,
          minHeight: 0,
          overflow: "auto",
          px: "4px",
          pt: "6px",
          pb: "10px",
          boxSizing: "border-box",
        }}
      >
        <Box
          sx={{
            // Seven years total, sized so the first five occupy the same
            // initial viewport width as the original five-year planner.
            width: "140%",
            minWidth: 952,
            height: "100%",
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
            flexShrink: 0,
          }}
        >
          {/* Timeline canvas */}
          <Box
            sx={{
              position: "relative",
              flex: 1,
              minHeight: 0,
              border: "1.5px solid #777",
              borderBottom: 0,
              boxSizing: "border-box",
            }}
            aria-label="Seven-year planning area"
          >
            {/* Season and year dividers */}
            <Box
              sx={{
                ...columnGrid,
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
              }}
            >
              {Array.from({ length: SEASON_COUNT }, (_, index) => (
                <Box
                  key={index}
                  sx={{
                    minWidth: 0,
                    borderRight:
                      index === SEASON_COUNT - 1
                        ? 0
                        : (index + 1) % 4 === 0
                          ? "2px solid #888"
                          : "1px dashed #888",
                  }}
                />
              ))}
            </Box>

            {/* Automatically positioned plan blocks */}
            <Box
              sx={{
                position: "absolute",
                inset: "0px 0px 0px 0px",
                display: "grid",
                gridTemplateColumns: `repeat(${SEASON_COUNT}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${safeLaneCount}, minmax(0, 1fr))`,
                gap: "0px",
                pointerEvents: "none",
              }}
            >
              {placedBlocks.map((block) => (
                <Box
                  key={block._key}
                  sx={{
                    gridColumn: `${block._startColumn + 1} / span ${block._span}`,
                    gridRow: block._lane + 1,
                    minWidth: 0,
                    minHeight: 0,
                    overflow: "hidden",
                    border: "1px solid rgba(0,0,0,.18)",
                    borderRadius: "2px",
                    backgroundColor: block.headerBg || "#e8e8e8",
                    boxShadow: "0 1px 2px rgba(0,0,0,.08)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    p: 1,
                  }}
                >
                  <Typography
                    component="div"
                    sx={{
                      width: "100%",
                      color: block.headerColor || "#242424",
                      fontFamily: block.headerFontFamily || "Arial, Helvetica, sans-serif",
                      fontSize: block.headerFontSize || 14,
                      fontWeight: block.headerFontWeight || 700,
                      lineHeight: 1.25,
                      overflow: "hidden",
                      overflowWrap: "anywhere",
                        paddingTop: block.headerPaddingTop || 0,
                    }}
                  >
                    {block.title}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          {/* Season labels */}
          <Box sx={{ ...columnGrid, flex: "0 0 auto" }}>
            {Array.from({ length: YEAR_COUNT }, (_, yearIndex) =>
              SEASONS.map((season) => (
                <Typography
                  key={`${yearIndex}-${season}`}
                  component="div"
                  sx={{
                    pt: "6px",
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: ".02em",
                    lineHeight: 1.2,
                  }}
                >
                  {season}
                </Typography>
              ))
            )}
          </Box>

          {/* Age labels */}
          <Box sx={{ ...columnGrid, flex: "0 0 auto", mt: ".4em" }}>
            {Array.from({ length: YEAR_COUNT }, (_, yearIndex) => (
              <Typography
                key={`age-${yearIndex}`}
                component="div"
                sx={{
                  gridColumn: "span 4",
                  pt: "7px",
                  fontSize: "2.25em",
                  lineHeight: 1.1,
                  fontWeight: 300,
                  whiteSpace: "nowrap",
                  fontFamily: "Playwrite DE LA",
                }}
              >
                {numberToWords(startAge + yearIndex)}
              </Typography>
            ))}
          </Box>

          {/* Calendar years */}
          <Box sx={{ ...columnGrid, flex: "0 0 auto", mt: "1em" }}>
            {Array.from({ length: YEAR_COUNT }, (_, yearIndex) => (
              <Typography
                key={`year-${yearIndex}`}
                component="div"
                sx={{
                  gridColumn: "span 4",
                  pt: "3px",
                  fontWeight: 600,
                  color: "#000",
                  fontSize: 24,
                  lineHeight: 1.2,
                }}
              >
                {startYear + yearIndex}
              </Typography>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
