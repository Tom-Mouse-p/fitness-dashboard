"use client";

import { useCallback, useState } from "react";

import { DateCalendar } from "@mui/x-date-pickers";
import { PickerSelectionState } from "@mui/x-date-pickers/internals";
import {
  ChevronLeft,
  ChevronRight,
  EventRepeat,
  ExpandCircleDownOutlined,
  ExpandLess,
  ExpandMore,
  Today,
} from "@mui/icons-material";
import { ButtonGroup, Button, Popover, Typography } from "@mui/material";
import dayjs, { Dayjs } from "dayjs";
import localizedFormats from "dayjs/plugin/localizedFormat";

dayjs.extend(localizedFormats);

const WEEKDAY_FORMATTER = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
});

const SAME_YEAR_FORMATTER = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "long",
});

const OTHER_YEAR_FORMATTER = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function getLabel(day: Dayjs) {
  const today = dayjs();

  if (day.isSame(today, "day")) {
    return "Today";
  }

  const yesterday = today.subtract(1, "day");
  if (day.isSame(yesterday, "day")) {
    return "Yesterday";
  }

  if (day.isSame(today, "week")) {
    return WEEKDAY_FORMATTER.format(day.toDate());
  }

  if (day.isSame(today, "year")) {
    return SAME_YEAR_FORMATTER.format(day.toDate());
  }

  return OTHER_YEAR_FORMATTER.format(day.toDate());
}

export default function DayNavigator({
  selectedDay,
  onSelectDay,
  disableFuture,
}: {
  selectedDay: Dayjs;
  onSelectDay: (day: Dayjs) => void;
  disableFuture?: boolean;
}) {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  const openDatePicker = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const closeDatePicker = useCallback(() => {
    setAnchorEl(null);
  }, []);

  const selectPreviousDay = useCallback(() => {
    onSelectDay(selectedDay.subtract(1, "day"));
  }, [selectedDay, onSelectDay]);

  const selectNextDay = useCallback(() => {
    onSelectDay(selectedDay.add(1, "day"));
  }, [selectedDay, onSelectDay]);

  const resetToToday = useCallback(() => {
    onSelectDay(dayjs().startOf("day"));
  }, [onSelectDay]);

  const handleChange = useCallback(
    (value: Dayjs | null, state: PickerSelectionState | undefined) => {
      if (state === "finish" && value) {
        onSelectDay(value);
        closeDatePicker();
      }
    },
    [onSelectDay, closeDatePicker],
  );

  const label = getLabel(selectedDay);
  const isToday = selectedDay.isSame(dayjs(), "day");
  const showNextDay = !(isToday && disableFuture);

  return (
    <div>
      <ButtonGroup variant="outlined" aria-label="day navigation buttons">
        <Button
          size="small"
          aria-label="previous day"
          onClick={selectPreviousDay}
        >
          <ChevronLeft />
        </Button>

        <Button
          onClick={openDatePicker}
          aria-label="open date picker"
          sx={{ textTransform: "none", gap: 1 }}
        >
          <Typography
            variant="h5"
            data-testid="current-day-label"
            sx={{ fontWeight: 500, fontSize: "1rem", lineHeight: 1.5 }}
          >
            {label}
          </Typography>
          {anchorEl ? <ExpandLess /> : <ExpandMore />}
        </Button>

        {showNextDay && (
          <Button size="small" aria-label="next day" onClick={selectNextDay}>
            <ChevronRight />
          </Button>
        )}

        {!isToday && (
          <Button
            size="small"
            aria-label="reset to today"
            title="Reset to today"
            onClick={resetToToday}
          >
            <EventRepeat />
          </Button>
        )}
      </ButtonGroup>

      <Popover
        open={!!anchorEl}
        onClose={closeDatePicker}
        anchorEl={anchorEl}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "left",
        }}
      >
        <DateCalendar
          value={selectedDay}
          onChange={handleChange}
          disableFuture={disableFuture}
        />
      </Popover>
    </div>
  );
}
