const browserModule = import('./solver.js');
window.mehfilSolver = {
  async options(payload) {
    const module = await browserModule;
    return JSON.parse(module.options(payload));
  },
  async runtime() {
    await browserModule;
    return 'Browser edition · Java solver built with Amazon Corretto 21 and TeaVM';
  }
};
