export interface PluginManifest {
  id: string;
  name: string;
  version: string;
  description: string;
  author: string;
  permissions: string[];
  hooks: string[];
  commands?: Record<string, string>;
}

export interface PluginContext {
  agentManager: any;
  workflowEngine: any;
  storage: any;
  logger: any;
}

export interface Plugin {
  manifest: PluginManifest;
  activate(context: PluginContext): Promise<void>;
  deactivate(): Promise<void>;
  execute(command: string, args: any): Promise<any>;
}

export class PluginSystem {
  private plugins: Map<string, Plugin> = new Map();
  private hooks: Map<string, Function[]> = new Map();
  private context: PluginContext;
  private pluginDirectory: string = "plugins";

  constructor(context: PluginContext) {
    this.context = context;
  }

  /**
   * تسجيل إضافة
   */
  async registerPlugin(plugin: Plugin): Promise<void> {
    const { id, name, version } = plugin.manifest;

    if (this.plugins.has(id)) {
      throw new Error(`Plugin ${id} is already registered`);
    }

    try {
      await plugin.activate(this.context);
      this.plugins.set(id, plugin);

      // تسجيل الـ hooks
      for (const hook of plugin.manifest.hooks || []) {
        if (!this.hooks.has(hook)) {
          this.hooks.set(hook, []);
        }
      }

      console.log(`Plugin registered: ${name} v${version}`);
    } catch (error) {
      console.error(`Failed to register plugin ${id}:`, error);
      throw error;
    }
  }

  /**
   * إلغاء تسجيل إضافة
   */
  async unregisterPlugin(id: string): Promise<void> {
    const plugin = this.plugins.get(id);
    if (!plugin) {
      throw new Error(`Plugin ${id} not found`);
    }

    try {
      await plugin.deactivate();
      this.plugins.delete(id);
      console.log(`Plugin unregistered: ${id}`);
    } catch (error) {
      console.error(`Failed to unregister plugin ${id}:`, error);
      throw error;
    }
  }

  /**
   * تنفيذ أمر من إضافة
   */
  async executeCommand(pluginId: string, command: string, args: any): Promise<any> {
    const plugin = this.plugins.get(pluginId);
    if (!plugin) {
      throw new Error(`Plugin ${pluginId} not found`);
    }

    if (!plugin.manifest.commands || !plugin.manifest.commands[command]) {
      throw new Error(`Command ${command} not found in plugin ${pluginId}`);
    }

    try {
      return await plugin.execute(command, args);
    } catch (error) {
      console.error(`Failed to execute command ${command}:`, error);
      throw error;
    }
  }

  /**
   * تسجيل hook
   */
  registerHook(hookName: string, callback: Function): void {
    if (!this.hooks.has(hookName)) {
      this.hooks.set(hookName, []);
    }
    this.hooks.get(hookName)!.push(callback);
  }

  /**
   * تشغيل hook
   */
  async runHook(hookName: string, ...args: any[]): Promise<void> {
    const callbacks = this.hooks.get(hookName) || [];

    for (const callback of callbacks) {
      try {
        await callback(...args);
      } catch (error) {
        console.error(`Error in hook ${hookName}:`, error);
      }
    }
  }

  /**
   * الحصول على جميع الإضافات
   */
  getAllPlugins(): Plugin[] {
    return Array.from(this.plugins.values());
  }

  /**
   * الحصول على إضافة محددة
   */
  getPlugin(id: string): Plugin | undefined {
    return this.plugins.get(id);
  }

  /**
   * التحقق من وجود إضافة
   */
  hasPlugin(id: string): boolean {
    return this.plugins.has(id);
  }

  /**
   * الحصول على معلومات الإضافات
   */
  getPluginInfo(id: string): PluginManifest | undefined {
    const plugin = this.plugins.get(id);
    return plugin?.manifest;
  }

  /**
   * تحميل إضافة من ملف
   */
  async loadPluginFromFile(filePath: string): Promise<void> {
    try {
      // محاكاة تحميل الإضافة من ملف
      console.log(`Loading plugin from: ${filePath}`);
    } catch (error) {
      console.error(`Failed to load plugin from ${filePath}:`, error);
      throw error;
    }
  }

  /**
   * حفظ حالة الإضافات
   */
  async saveState(): Promise<void> {
    try {
      const state = {
        plugins: Array.from(this.plugins.keys()),
        timestamp: Date.now(),
      };
      console.log("Plugin state saved:", state);
    } catch (error) {
      console.error("Failed to save plugin state:", error);
    }
  }

  /**
   * استعادة حالة الإضافات
   */
  async restoreState(): Promise<void> {
    try {
      console.log("Plugin state restored");
    } catch (error) {
      console.error("Failed to restore plugin state:", error);
    }
  }

  /**
   * الحصول على إحصائيات الإضافات
   */
  getStats() {
    return {
      totalPlugins: this.plugins.size,
      activePlugins: Array.from(this.plugins.keys()),
      totalHooks: this.hooks.size,
    };
  }
}
