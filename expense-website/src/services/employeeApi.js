const sample = [
  { id: '1', first_name: 'Asha', last_name: 'Patel', email: 'asha@example.com', role: 'Employee', manager_name: 'Ravi Kumar', team: 'Finance' },
  { id: '2', first_name: 'Ravi', last_name: 'Kumar', email: 'ravi@example.com', role: 'Manager', manager_name: '', team: 'Finance' },
  { id: '3', first_name: 'Maya', last_name: 'Iyer', email: 'maya@example.com', role: 'Employee', manager_name: 'Ravi Kumar', team: 'Ops' }
];

export default {
  list: async (params = {}) => {
    // simulate API delay
    await new Promise((r) => setTimeout(r, 200));
    return { data: sample };
  },
  get: async (id) => sample.find((s) => s.id === id),
};
