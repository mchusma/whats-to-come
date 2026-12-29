// What the town is celebrating. The things to do on the square change it, and people read it.
const listeners = []
export const today = {
  festival: null,
  // The people replace this once they live here. gather([x, z], minutes) calls everybody over.
  gather() {},
  set(name) { if (name === today.festival) return; today.festival = name; for (const fn of listeners) fn(name) },
  changed(fn) { listeners.push(fn) },
  start() { listeners.length = 0; today.festival = null }
}
