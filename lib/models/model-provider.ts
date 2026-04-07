export type ModelProviderType = "ollama" | "openai" | "anthropic" | "local";

export interface ModelConfig {
  provider: ModelProviderType;
  model: string;
  apiKey?: string;
  baseUrl?: string;
  temperature: number;
  maxTokens: number;
  timeout?: number;
}

export interface ModelResponse {
  content: string;
  tokens: {
    input: number;
    output: number;
  };
  model: string;
  provider: ModelProviderType;
  processingTime: number;
}

export interface OllamaConfig extends ModelConfig {
  provider: "ollama";
  baseUrl: string;
  model: string;
}

export interface OpenAIConfig extends ModelConfig {
  provider: "openai";
  apiKey: string;
  model: string;
}

export interface AnthropicConfig extends ModelConfig {
  provider: "anthropic";
  apiKey: string;
  model: string;
}

export class AIModelProvider {
  private config: ModelConfig;

  constructor(config: ModelConfig) {
    this.config = config;
  }

  async generate(prompt: string, systemPrompt?: string): Promise<ModelResponse> {
    const startTime = Date.now();

    switch (this.config.provider) {
      case "ollama":
        return this.generateWithOllama(prompt, systemPrompt, startTime);
      case "openai":
        return this.generateWithOpenAI(prompt, systemPrompt, startTime);
      case "anthropic":
        return this.generateWithAnthropic(prompt, systemPrompt, startTime);
      case "local":
        return this.generateLocal(prompt, startTime);
      default:
        throw new Error(`Unknown provider: ${this.config.provider}`);
    }
  }

  private async generateWithOllama(
    prompt: string,
    systemPrompt: string | undefined,
    startTime: number
  ): Promise<ModelResponse> {
    const ollamaConfig = this.config as OllamaConfig;
    const fullPrompt = systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt;

    try {
      const response = await fetch(`${ollamaConfig.baseUrl}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: ollamaConfig.model,
          prompt: fullPrompt,
          temperature: ollamaConfig.temperature,
          num_predict: ollamaConfig.maxTokens,
          stream: false,
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.statusText}`);
      }

      const data = await response.json();

      return {
        content: data.response,
        tokens: {
          input: Math.ceil(fullPrompt.length / 4),
          output: Math.ceil(data.response.length / 4),
        },
        model: ollamaConfig.model,
        provider: "ollama",
        processingTime: Date.now() - startTime,
      };
    } catch (error) {
      throw new Error(`Ollama generation failed: ${error}`);
    }
  }

  private async generateWithOpenAI(
    prompt: string,
    systemPrompt: string | undefined,
    startTime: number
  ): Promise<ModelResponse> {
    const openaiConfig = this.config as OpenAIConfig;

    const messages: Array<{ role: string; content: string }> = [];
    if (systemPrompt) {
      messages.push({ role: "system", content: systemPrompt });
    }
    messages.push({ role: "user", content: prompt });

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiConfig.apiKey}`,
        },
        body: JSON.stringify({
          model: openaiConfig.model,
          messages,
          temperature: openaiConfig.temperature,
          max_tokens: openaiConfig.maxTokens,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`);
      }

      const data = await response.json();
      const content = data.choices[0].message.content;

      return {
        content,
        tokens: {
          input: data.usage.prompt_tokens,
          output: data.usage.completion_tokens,
        },
        model: openaiConfig.model,
        provider: "openai",
        processingTime: Date.now() - startTime,
      };
    } catch (error) {
      throw new Error(`OpenAI generation failed: ${error}`);
    }
  }

  private async generateWithAnthropic(
    prompt: string,
    systemPrompt: string | undefined,
    startTime: number
  ): Promise<ModelResponse> {
    const anthropicConfig = this.config as AnthropicConfig;
    const fullPrompt = systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt;

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": anthropicConfig.apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: anthropicConfig.model,
          max_tokens: anthropicConfig.maxTokens,
          messages: [{ role: "user", content: fullPrompt }],
        }),
      });

      if (!response.ok) {
        throw new Error(`Anthropic API error: ${response.statusText}`);
      }

      const data = await response.json();
      const content = data.content[0].text;

      return {
        content,
        tokens: {
          input: data.usage.input_tokens,
          output: data.usage.output_tokens,
        },
        model: anthropicConfig.model,
        provider: "anthropic",
        processingTime: Date.now() - startTime,
      };
    } catch (error) {
      throw new Error(`Anthropic generation failed: ${error}`);
    }
  }

  private async generateLocal(prompt: string, startTime: number): Promise<ModelResponse> {
    const content = `[Local Model Response] ${prompt}`;

    return {
      content,
      tokens: {
        input: Math.ceil(prompt.length / 4),
        output: Math.ceil(content.length / 4),
      },
      model: "local-model",
      provider: "local",
      processingTime: Date.now() - startTime,
    };
  }
}

export class AIModelManager {
  private providers: Map<string, AIModelProvider> = new Map();
  private defaultProvider: string = "ollama";

  addProvider(name: string, config: ModelConfig): void {
    this.providers.set(name, new AIModelProvider(config));
  }

  removeProvider(name: string): boolean {
    return this.providers.delete(name);
  }

  getProvider(name: string): AIModelProvider | undefined {
    return this.providers.get(name);
  }

  setDefaultProvider(name: string): void {
    if (this.providers.has(name)) {
      this.defaultProvider = name;
    }
  }

  async generate(
    prompt: string,
    systemPrompt?: string,
    providerName?: string
  ): Promise<ModelResponse> {
    const provider = this.providers.get(providerName || this.defaultProvider);
    if (!provider) {
      throw new Error(`Provider not found: ${providerName || this.defaultProvider}`);
    }
    return provider.generate(prompt, systemPrompt);
  }

  getAllProviders(): string[] {
    return Array.from(this.providers.keys());
  }
}
