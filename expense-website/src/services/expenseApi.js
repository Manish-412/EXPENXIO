const sample = [
  { id: 'e1', amount: '1200', category: 'Travel', date: '2025-09-20', description: 'Flight to meeting', status: 'Approved' },
  { id: 'e2', amount: '45', category: 'Meals', date: '2025-09-22', description: 'Lunch with client', status: 'Pending' }
];

export default {
  list: async () => {
    await new Promise((r) => setTimeout(r, 200));
    return { data: sample };
  },
  create: async (payload) => {
    const item = { id: `e${Math.random().toString(36).slice(2, 8)}`, status: 'Pending', ...payload };
    sample.unshift(item);
    await new Promise((r) => setTimeout(r, 200));
    return { data: item };
  },
  update: async (id, patch) => {
    const idx = sample.findIndex((s) => s.id === id);
    if (idx >= 0) sample[idx] = { ...sample[idx], ...patch };
    await new Promise((r) => setTimeout(r, 200));
    return { data: sample[idx] };
  }
};
