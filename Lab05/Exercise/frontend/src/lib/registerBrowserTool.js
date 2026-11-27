export function registerBrowserTool(tool) {
  const context = document.modelContext ?? navigator.modelContext;
  if (!context?.registerTool) return () => {};
  const controller = new AbortController();
  let registered = false;

  async function register() {
    try {
      await context.registerTool(tool, { signal: controller.signal });
      if (controller.signal.aborted) context.unregisterTool?.(tool.name);
      else registered = true;
    } catch (error) {
      if (!controller.signal.aborted) console.error("WebMCP registration failed:", error);
    }
  }

  void register();
  return () => {
    controller.abort();
    if (registered) context.unregisterTool?.(tool.name);
  };
}
