function getDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function generateRevenueData() {
  const data = [];
  const date = new Date(2026, 0, 1);

  for (let i = 0; i < 365; i++) {
    const dateString = getDateString(date);

    const earning = Math.floor(Math.random() * (300 - 50 + 1)) + 50;
    const expense = -(Math.floor(Math.random() * (180 - 30 + 1)) + 30);

    data.push({
      date: dateString,
      earning: earning,
      expense: expense,
    });

    date.setDate(date.getDate() + 1);
  }

  return data;
}