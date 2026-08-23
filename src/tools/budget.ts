export function calculateBudget(
  restaurant: number,
  activity: number,
  transport: number
) {
  const total = restaurant + activity + transport;

  return {
    restaurant,
    activity,
    transport,
    total,
    currency: "EUR",
  };
}