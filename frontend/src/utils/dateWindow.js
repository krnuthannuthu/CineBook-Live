// Rolling 3-day booking window, computed in Asia/Kolkata (IST) regardless of
// the visitor's own device timezone - matches the backend's own calculation
// (GET /api/v1/booking-window), which is the real source of truth enforced
// server-side. This client-side copy only drives the date picker's min/max
// and default value so the UI feels instant; the backend validates again on
// every showtime lookup and booking.

const IST_TIME_ZONE = 'Asia/Kolkata'
const WINDOW_DAYS_AHEAD = 3

// Returns YYYY-MM-DD for "now" in Asia/Kolkata, independent of device timezone.
export function getIstTodayISO() {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: IST_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  // en-CA formats as YYYY-MM-DD, which is exactly what <input type="date"> needs.
  return formatter.format(new Date())
}

export function addDaysISO(isoDate, days) {
  const [year, month, day] = isoDate.split('-').map(Number)
  const dt = new Date(Date.UTC(year, month - 1, day))
  dt.setUTCDate(dt.getUTCDate() + days)
  return dt.toISOString().slice(0, 10)
}

// { today, maxDate, dates: [today, today+1, today+2, today+3] }, all YYYY-MM-DD.
export function getBookingWindow() {
  const today = getIstTodayISO()
  const dates = []
  for (let i = 0; i <= WINDOW_DAYS_AHEAD; i += 1) {
    dates.push(addDaysISO(today, i))
  }
  return { today, maxDate: dates[dates.length - 1], dates }
}

export function isDateWithinWindow(isoDate) {
  if (!isoDate) return false
  const { today, maxDate } = getBookingWindow()
  return isoDate >= today && isoDate <= maxDate
}
