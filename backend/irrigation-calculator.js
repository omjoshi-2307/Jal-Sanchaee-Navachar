export class IrrigationInputError extends Error {
  constructor(message) {
    super(message);
    this.name = 'IrrigationInputError';
  }
}
const normalizeToken = (value) => String(value).trim().toLowerCase().replace(/[\\s_-]+/g, '');
const AREA_TO_ACRES = {
  acre: 1,
  acres: 1,
  hectare: 2.47105,
  hectares: 2.47105,
  ha: 2.47105,
  sqft: 1 / 43560,
  squarefoot: 1 / 43560,
  squarefeet: 1 / 43560,
};
const formatLocalDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export function calculateIrrigation(data, now = new Date()) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new IrrigationInputError('Form data must be an object.');
  }
  if (!(now instanceof Date) || !Number.isFinite(now.getTime())) {
    throw new IrrigationInputError('Schedule start date must be a valid date.');
  }

  const areaValue = data.area;
  if ((typeof areaValue !== 'number' && typeof areaValue !== 'string') ||
      (typeof areaValue === 'string' && !areaValue.trim())) {
    throw new IrrigationInputError('Farm area must be a positive number.');
  }
  const area = Number(areaValue);
  if (!Number.isFinite(area) || area <= 0) {
    throw new IrrigationInputError('Farm area must be a positive number.');
  }

  const unit = normalizeToken(data.unit ?? 'acres');
  const conversion = Object.hasOwn(AREA_TO_ACRES, unit) ? AREA_TO_ACRES[unit] : undefined;
  if (conversion === undefined) {
    throw new IrrigationInputError('Unsupported farm-area unit. Use acres, hectares, or square feet.');
  }
  const areaInAcres = area * conversion;
  if (!Number.isFinite(areaInAcres)) {
    throw new IrrigationInputError('Farm area is outside the supported range.');
  }

  const cropName = String(data.cropName ?? 'default').trim() || 'default';
  if (cropName.length > 80) throw new IrrigationInputError('Crop name must be 80 characters or fewer.');
  const season = normalizeToken(data.season ?? 'rabi');
  const soilType = normalizeToken(data.soilType ?? 'loamy');

  const seasonalMultipliers = { kharif: 0.8, rabi: 1.1, zaid: 1.5 };
  if (!Object.hasOwn(seasonalMultipliers, season)) {
    throw new IrrigationInputError('Unsupported season. Use Kharif, Rabi, or Zaid.');
  }
  if (!['sandy', 'clay', 'loamy', 'silt'].includes(soilType)) {
    throw new IrrigationInputError('Unsupported soil type. Use Sandy, Clay, Loamy, or Silt.');
  }

  const baseWaterPerAcre = 5000;
  const cropKey = cropName.toLowerCase();
  const cropFactor = cropKey.includes('wheat') ? 1.2 : cropKey.includes('rice') ? 1.8 : 1.0;
  const seasonalMultiplier = seasonalMultipliers[season];
  const soilAdjustment = soilType === 'sandy' ? 1.4 : soilType === 'clay' ? 0.7 : 1.0;
  const totalWater = areaInAcres * baseWaterPerAcre * cropFactor * seasonalMultiplier * soilAdjustment;
  if (!Number.isFinite(totalWater) || totalWater > Number.MAX_SAFE_INTEGER) {
    throw new IrrigationInputError('Calculated water requirement is outside the supported range.');
  }
  const totalMonthlyWater = Math.round(totalWater);
  const frequency = soilType === 'sandy' ? 'Daily' : 'Twice a week';
  const baseWeeklyWater = Math.floor(totalMonthlyWater / 4);
  const remainder = totalMonthlyWater % 4;

  const schedule = Array.from({ length: 4 }, (_, index) => {
    const date = new Date(now);
    date.setDate(date.getDate() + index * 7);
    return {
      week: index + 1,
      date: formatLocalDate(date),
      waterQuantityLiters: baseWeeklyWater + (index < remainder ? 1 : 0),
      frequency,
      instructions: `Water in the early ${index % 2 === 0 ? 'morning' : 'evening'} for best results.`,
    };
  });

  return {
    summary: {
      cropName,
      totalMonthlyWater,
      averageFrequency: frequency,
      metrics: {
        cropFactor,
        seasonalMultiplier,
        soilAdjustment,
        areaInAcres: areaInAcres.toFixed(2),
      },
    },
    schedule,
  };
}
