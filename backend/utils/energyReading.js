function validateReading(body) {
  const { readingDate, consumptionKwh, ratePerKwh, notes } = body;

  if (
    typeof readingDate !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(readingDate)
  ) {
    return { error: "Please enter a valid reading date." };
  }

  const date = new Date(`${readingDate}T12:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== readingDate
  ) {
    return { error: "Please enter a valid reading date." };
  }

  if (
    typeof consumptionKwh !== "number" ||
    !Number.isFinite(consumptionKwh) ||
    consumptionKwh < 0 ||
    consumptionKwh > 1000000
  ) {
    return {
      error: "Energy consumption must be between 0 and 1,000,000 kWh.",
    };
  }

  if (
    typeof ratePerKwh !== "number" ||
    !Number.isFinite(ratePerKwh) ||
    ratePerKwh < 0 ||
    ratePerKwh > 1000
  ) {
    return {
      error: "Electricity rate must be between 0 and 1,000.",
    };
  }

  if (notes !== undefined && typeof notes !== "string") {
    return { error: "Notes must be text." };
  }

  if (typeof notes === "string" && notes.trim().length > 500) {
    return { error: "Notes cannot exceed 500 characters." };
  }

  return {
    value: {
      readingDate: date,
      consumptionKwh,
      ratePerKwh,
      totalCost:
        Math.round(consumptionKwh * ratePerKwh * 100) / 100,
      notes: typeof notes === "string" ? notes.trim() : "",
    },
  };
}

module.exports = { validateReading };
