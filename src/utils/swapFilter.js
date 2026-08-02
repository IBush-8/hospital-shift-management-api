exports.filterUpcomingSwaps = (
  swaps,
  includePast = false
) => {
  if (includePast) return swaps;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return swaps.filter((swap) => {
    const shiftDate = swap?.fromAssignmentId?.shiftId?.date;

    return shiftDate && new Date(shiftDate) >= today;
  });
};