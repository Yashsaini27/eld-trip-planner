MAX_DRIVE_HOURS = 11
MAX_SHIFT_HOURS = 14
BREAK_AFTER_HOURS = 8
BREAK_DURATION = 0.5
OFF_DUTY_HOURS = 10
FUEL_STOP_MILES = 1000
FUEL_STOP_DURATION = 0.5
PICKUP_DURATION = 1.0
DROPOFF_DURATION = 1.0
MAX_CYCLE_HOURS = 70


def generate_logs(total_drive_hours: float, total_miles: float, cycle_used_hours: float) -> list:
    logs = []
    remaining_drive = total_drive_hours
    total_miles = total_miles
    day_number = 1
    cycle_hours_used = cycle_used_hours
    miles_driven_so_far = 0

    while remaining_drive > 0:
        day = {
            'day': day_number,
            'drive_hours': 0,
            'on_duty_hours': 0,
            'off_duty_hours': OFF_DUTY_HOURS,
            'sleeper_berth_hours': 0,
            'breaks': [],
            'stops': [],
        }

        shift_remaining = MAX_SHIFT_HOURS
        drive_remaining_today = min(MAX_DRIVE_HOURS, remaining_drive)
        continuous_drive = 0

        if day_number == 1:
            day['stops'].append({'type': 'pickup', 'duration': PICKUP_DURATION})
            shift_remaining -= PICKUP_DURATION
            day['on_duty_hours'] += PICKUP_DURATION

        while drive_remaining_today > 0 and shift_remaining > 0:
            drive_until_break = BREAK_AFTER_HOURS - continuous_drive
            segment = min(drive_remaining_today, drive_until_break, shift_remaining)

            day['drive_hours'] += segment
            day['on_duty_hours'] += segment
            drive_remaining_today -= segment
            remaining_drive -= segment
            shift_remaining -= segment
            continuous_drive += segment

            miles_this_segment = (segment / total_drive_hours) * total_miles
            miles_driven_so_far += miles_this_segment
            if miles_driven_so_far >= FUEL_STOP_MILES:
                day['stops'].append({'type': 'fuel', 'duration': FUEL_STOP_DURATION})
                day['on_duty_hours'] += FUEL_STOP_DURATION
                shift_remaining -= FUEL_STOP_DURATION
                miles_driven_so_far -= FUEL_STOP_MILES

            if continuous_drive >= BREAK_AFTER_HOURS and drive_remaining_today > 0:
                day['breaks'].append({'duration': BREAK_DURATION})
                day['on_duty_hours'] += BREAK_DURATION
                shift_remaining -= BREAK_DURATION
                continuous_drive = 0

        if remaining_drive <= 0:
            day['stops'].append({'type': 'dropoff', 'duration': DROPOFF_DURATION})
            day['on_duty_hours'] += DROPOFF_DURATION

        day['drive_hours'] = round(day['drive_hours'], 2)
        day['on_duty_hours'] = round(day['on_duty_hours'], 2)
        cycle_hours_used += day['on_duty_hours']

        if cycle_hours_used >= MAX_CYCLE_HOURS:
            day['cycle_warning'] = True

        logs.append(day)
        day_number += 1

    return logs