// Mock storage for local development
const localStore = {};

window.storage = {
  async get(key) {
    const value = localStorage.getItem(key);
    return value ? { key, value, shared: false } : null;
  },
  async set(key, value) {
    localStorage.setItem(key, value);
    return { key, value, shared: false };
  },
  async delete(key) {
    localStorage.removeItem(key);
    return { key, deleted: true, shared: false };
  },
  async list(prefix) {
    const keys = Object.keys(localStorage).filter(k => k.startsWith(prefix));
    return { keys, prefix, shared: false };
  }
};