export const CATEGORIES = {
  expense: [
    "Food", "Groceries", "Rent", "Transport", "Utilities", "Mobile & internet",
    "Health", "Education", "Shopping", "Entertainment", "Family", "Festivals", "Other",
  ],
  income: ["Salary", "Freelance", "Business", "Gift", "Interest", "Remittance", "Other"],
};

// Distinct but calm swatches for the spending strip and category list.
const SWATCHES = ["#2f5bd3", "#d9822b", "#2a9d8f", "#9b5de5", "#e05780", "#6c8a2e", "#c7a008", "#4b6584"];

export const colorFor = (index) => SWATCHES[index % SWATCHES.length];
